import { fetchData } from "@common/utilities/connections/api-fetcher";
import type { FetchLocation, FetchOptions } from "@common/utilities/connections/api-fetcher";
import { ttStorage } from "@common/utilities/context";
import type { SerializedLogEntry } from "@common/utilities/logging/remote-logging-entry";
import { ttCache } from "@common/utilities/storage/cache";
import type { CacheEntry, DatabaseCache } from "@common/utilities/storage/cache";
import type { DatabaseNotes } from "@common/utilities/storage/database";
import { bumpCacheVersion, getCache, removeCacheEntries, setCacheEntries } from "@common/utilities/storage/idb-cache";
import { bumpNotesVersion, getNotes, removeNotes, setNotes } from "@common/utilities/storage/idb-notes";
import { resetAlarms } from "@extension/entrypoints/background";
import { dispatchNotification, getNotificationSound, notificationTestPlayer } from "@extension/entrypoints/background/notifications";
import { timedUpdates } from "@extension/entrypoints/background/updates";
import { updateCompanydata } from "@extension/entrypoints/background/updates/companydata";
import { updateFactiondata } from "@extension/entrypoints/background/updates/factiondata";
import { updateStocks } from "@extension/entrypoints/background/updates/stockdata";
import { updateTorndata } from "@extension/entrypoints/background/updates/torndata";
import { updateUserdata } from "@extension/entrypoints/background/updates/userdata";
import type { Browser } from "@wxt-dev/browser";
import { enqueueRemoteLog } from "@/runtime/remote-logging";

type Alarm = Browser.alarms.Alarm;

type ActionResponse = { success: true } | { success: false; error: any } | { success: false; message: string };

export class BackgroundService {
	async initialize(): Promise<ActionResponse> {
		await timedUpdates();
		return { success: true };
	}

	playNotificationSound(s: string, volume: number, allowDefault?: boolean) {
		const sound = getNotificationSound(s, allowDefault ?? true);
		if (!sound) return;

		notificationTestPlayer.volume = volume / 100;
		notificationTestPlayer.src = sound;
		void notificationTestPlayer.play();
	}

	stopNotificationSound() {
		void notificationTestPlayer.pause();
	}

	notification(title: string, message: string, url?: string): Promise<ActionResponse> {
		return new Promise<ActionResponse>((resolve) => {
			dispatchNotification({
				title,
				message,
				url,
				type: "unknown",
				key: Date.now(),
				date: Date.now(),
			})
				.then(() => resolve({ success: true }))
				.catch((error) => resolve({ success: false, error }));
		});
	}

	fetchRelay<R = any>(location: FetchLocation, options: Partial<FetchOptions> = {}): Promise<R> {
		return fetchData<R>(location, options);
	}

	async remoteLog(entry: SerializedLogEntry): Promise<void> {
		enqueueRemoteLog(entry);
	}

	async forceUpdate(update: "torndata" | "stocks" | "factiondata" | "companydata" | "userdata"): Promise<ActionResponse> {
		let updateFunction: (forceUpdate?: boolean) => Promise<unknown>;

		if (update === "torndata") updateFunction = updateTorndata;
		else if (update === "stocks") updateFunction = updateStocks;
		else if (update === "factiondata") updateFunction = updateFactiondata;
		else if (update === "companydata") updateFunction = updateCompanydata;
		else if (update === "userdata") updateFunction = updateUserdata;
		else {
			return { success: false, message: "Unknown update type." };
		}

		await updateFunction(true);
		return { success: true };
	}

	async removeDatabaseSection(section: string): Promise<ActionResponse> {
		await ttStorage.remove(section);
		return { success: true };
	}

	async reinitializeTimers(): Promise<Alarm[]> {
		await resetAlarms();
		return browser.alarms.getAll();
	}

	async clearCache(): Promise<ActionResponse> {
		await ttCache.clear();
		return { success: true };
	}

	cacheGet(): Promise<DatabaseCache | undefined> {
		return getCache();
	}

	async cacheSetEntries(entries: CacheEntry[]): Promise<void> {
		await setCacheEntries(entries);
		await bumpCacheVersion();
	}

	async cacheClearEntries(section?: string): Promise<void> {
		await removeCacheEntries(section);
		await bumpCacheVersion();
	}

	notesGet(): Promise<DatabaseNotes | undefined> {
		return getNotes();
	}

	async notesSet(notes: DatabaseNotes): Promise<void> {
		await setNotes(notes);
		await bumpNotesVersion();
	}

	async notesClear(): Promise<void> {
		await removeNotes();
		await bumpNotesVersion();
	}
}
