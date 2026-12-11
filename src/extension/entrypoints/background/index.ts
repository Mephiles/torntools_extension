import { ttStorage } from "@common/utilities/context";
import { logger } from "@common/utilities/logging/logger";
import { getErrorEventContext, getRejectionEventContext } from "@common/utilities/logging/remote-logging-context";
import { exposeDebugObjects } from "@common/utilities/pages-debug";
import { ttCache } from "@common/utilities/storage/cache";
import { getStorageProblems, initializeDatabase, loadDatabase, migrateDatabase, storageListeners, version } from "@common/utilities/storage/database";
import type { Database, RecursivePartial, Writable } from "@common/utilities/storage/database";
import { noop } from "@common/utilities/utilities";
import { cleanupNotifications, initializeBackoff } from "@extension/entrypoints/background/notifications";
import type { NotificationRelation } from "@extension/entrypoints/background/notifications";
import { timedUpdates } from "@extension/entrypoints/background/updates/";
import { showIconBars } from "@extension/entrypoints/background/updates/icon-bars";
import { registerExtensionContext } from "@extension/runtime/extension-context";
import { setSourceContext, setSourceMapper } from "@extension/runtime/remote-logging";
import { ensureRemoteLoggingInstallId } from "@extension/runtime/remote-logging-state";
import { BACKGROUND_SERVICE_KEY, SOURCE_SERVICE_KEY } from "@extension/services/proxy-service-keys";
import { getSourceService } from "@extension/services/SourceService";
import { registerService } from "@webext-core/proxy-service";
import { browser } from "wxt/browser";
import type { Browser } from "wxt/browser";
import { BackgroundService } from "@/services/BackgroundService";

type Alarm = Browser.alarms.Alarm;

let iconBarListenerRegistered = false;

function onInitialisation() {
	registerExtensionContext();
	browser.alarms.getAll().then((currentAlarms) => {
		if (currentAlarms.length === Object.keys(ALARM_NAMES).length) return;

		void resetAlarms();
	});
}

function registerShowIconBarsListener() {
	if (iconBarListenerRegistered) return;
	iconBarListenerRegistered = true;
	storageListeners.settings.push(showIconBars);
}

let storageProblemNotified = false;

/**
 * Warns about storage that could not be read. Only once per browser session: the corruption stays until the user repairs it,
 * and the background context is started repeatedly.
 */
async function noticeStorageProblems() {
	if (storageProblemNotified) return;

	await loadDatabase().catch(noop);

	const problems = getStorageProblems();
	if (!problems.length) return;

	storageProblemNotified = true;
	logger.warn(`Unreadable storage sections: ${problems.map(({ key }) => key).join(", ")}`);

	await browser.notifications.create("torntools-storage-problems", {
		type: "basic",
		iconUrl: browser.runtime.getURL("/images/icon_128.png"),
		title: "TornTools couldn't read your saved data",
		message: "Some settings or data may be missing. Open Settings, then About, to repair it.",
	});
}

async function onInstall() {
	await migrateDatabase(true);
	void initializeDatabase();
	void noticeStorageProblems().catch(noop);
	void checkUpdate();
	void ensureRemoteLoggingInstallId().catch(() => {});

	initializeBackoff();
	void resetAlarms();

	// These are refresh tasks, not clearing.
	clearCache();

	// Initial call
	await timedUpdates();

	void showIconBars();
	registerShowIconBarsListener();
}

async function checkUpdate() {
	const oldVersion = version.oldVersion;
	const newVersion = browser.runtime.getManifest().version;

	const change: RecursivePartial<Writable<Database>> = { version: { oldVersion: newVersion } };
	if (oldVersion !== newVersion) {
		logger.info("New version detected!", newVersion);
		change.version!.showNotice = true;
	}

	await ttStorage.change(change);
}

async function onStartup() {
	await migrateDatabase(false);
	void initializeDatabase();
	void noticeStorageProblems().catch(noop);
	void checkUpdate();
	void ensureRemoteLoggingInstallId().catch(() => {});

	initializeBackoff();

	// These are refresh tasks, not clearing.
	clearCache();

	// Initial call
	await timedUpdates();

	void showIconBars();
	registerShowIconBarsListener();
}

const ALARM_NAMES = {
	CLEAR_CACHE: "clear-cache-alarm",
	DATA_UPDATE: "data-update-alarm",
	CLEANUP_NOTIFICATIONS: "CLEANUP_NOTIFICATIONS-ALARM",
} as const;

async function onAlarm(alarm: Alarm) {
	await loadDatabase();

	switch (alarm.name) {
		case ALARM_NAMES.CLEAR_CACHE:
			clearCache();
			break;
		case ALARM_NAMES.CLEANUP_NOTIFICATIONS:
			await cleanupNotifications();
			break;
		case ALARM_NAMES.DATA_UPDATE:
			await timedUpdates();
			break;
		default:
			logger.warn(`Unknown alarm: ${alarm.name}`);
	}
}

function clearCache() {
	ttCache
		.refresh()
		.catch((cause) => {
			logger.warn("Failed to properly refresh the cache, moving over to clearing it entirely.", cause);
			return ttCache.clear();
		})
		.catch((error) => logger.error("Error while refreshing and clearing cache.", error));
}

export async function resetAlarms() {
	await browser.alarms.clearAll();

	void browser.alarms.create(ALARM_NAMES.CLEAR_CACHE, { periodInMinutes: 60 });
	void browser.alarms.create(ALARM_NAMES.DATA_UPDATE, { periodInMinutes: 0.5 });
	void browser.alarms.create(ALARM_NAMES.CLEANUP_NOTIFICATIONS, { periodInMinutes: 60 });
}

function onNotificationClicked(id: string) {
	const relation = ttCache.get<NotificationRelation>("notification-relations", id);
	if (!relation?.link) return;

	void browser.tabs.create({ url: relation.link });
}

// noinspection JSUnusedGlobalSymbols
export default defineBackground(() => {
	onInitialisation();
	browser.runtime.onInstalled.addListener(onInstall);
	browser.runtime.onStartup.addListener(onStartup);
	browser.alarms.onAlarm.addListener(onAlarm);
	browser.notifications.onClicked.addListener(onNotificationClicked);

	const backgroundService = new BackgroundService();
	registerService(BACKGROUND_SERVICE_KEY, backgroundService);

	const sourceService = getSourceService();
	registerService(SOURCE_SERVICE_KEY, sourceService);
	setSourceMapper((stack) => sourceService.mappedStack(stack));
	setSourceContext((frame) => sourceService.sourceContext(frame.filename, frame.lineno));

	if ("connection" in navigator) {
		// @ts-expect-error Not part of the standard, only available on Chromium-based browsers.
		navigator.connection.addEventListener("change", async () => {
			if (navigator.onLine) await timedUpdates();
		});
	} else if (typeof window !== "undefined") {
		window.addEventListener("online", timedUpdates);
	} else {
		self.addEventListener("online", timedUpdates);
	}
	self.addEventListener("error", (event) => {
		getErrorEventContext(event)
			.then((context) =>
				logger
					.to("remote")
					.withRemoteContext(context)
					.error("Uncaught window error in the background: ", event.error ? event.error : event),
			)
			.catch(noop);
	});
	self.addEventListener("unhandledrejection", (event) => {
		logger.to("remote").error("Uncaught promise rejection in the background:", event.reason, getRejectionEventContext(event));
	});
	exposeDebugObjects(backgroundService);
});
