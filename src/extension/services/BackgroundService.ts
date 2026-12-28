import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import type { FetchLocation, FetchOptions } from "@common/utilities/connections/api-fetcher.ts";
import { ttStorage } from "@common/utilities/context.ts";
import type { SerializedLogEntry } from "@common/utilities/logging/remote-logging-entry.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import type { CacheEntry, DatabaseCache } from "@common/utilities/storage/cache.ts";
import { discardStorageSection as discardDatabaseSection, getStorageProblems, getStorageRepairs, loadDatabase } from "@common/utilities/storage/database.ts";
import type { DatabaseKey, DatabaseNotes } from "@common/utilities/storage/database.ts";
import { bumpCacheVersion, getCache, removeCacheEntries, setCacheEntries } from "@common/utilities/storage/idb-cache.ts";
import { bumpNotesVersion, getNotes, removeNotes, setNotes } from "@common/utilities/storage/idb-notes.ts";
import type { StorageProblem } from "@common/utilities/storage/recovery.ts";
import { resetAlarms } from "@extension/entrypoints/background";
import { dispatchNotification, getNotificationSound, notificationTestPlayer } from "@extension/entrypoints/background/notifications.ts";
import { timedUpdates } from "@extension/entrypoints/background/updates";
import { updateCompanydata } from "@extension/entrypoints/background/updates/companydata.ts";
import { updateFactiondata } from "@extension/entrypoints/background/updates/factiondata.ts";
import { updateStocks } from "@extension/entrypoints/background/updates/stockdata.ts";
import { updateTorndata } from "@extension/entrypoints/background/updates/torndata.ts";
import { updateUserdata } from "@extension/entrypoints/background/updates/userdata.ts";
import type { Browser } from "@wxt-dev/browser";
import { enqueueRemoteLog } from "@/runtime/remote-logging.ts";

type Alarm = Browser.alarms.Alarm;

type ActionResponse = { success: true } | { success: false; error: any } | { success: false; message: string };

export interface StorageRecoveryResult {
	/** Sections that were dropped and reset to their defaults while checking. */
	repaired: StorageProblem[];
	/** Sections that cannot be repaired without losing data the user may still want. */
	remaining: StorageProblem[];
}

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

	/**
	 * Re-reads the storage and repairs everything that can be repaired without losing user data.
	 */
	async checkStorage(): Promise<StorageRecoveryResult> {
		await loadDatabase(true);
		return { repaired: getStorageRepairs(), remaining: getStorageProblems() };
	}

	/** Drops a section the user explicitly agreed to lose. */
	async discardStorageSection(key: DatabaseKey): Promise<ActionResponse> {
		try {
			await discardDatabaseSection(key);
			return { success: true };
		} catch (error) {
			return { success: false, error };
		}
	}

	/** Last resort: clears everything except the API key and the install id. */
	async resetStorage(): Promise<ActionResponse> {
		try {
			await ttStorage.reset();
			await loadDatabase(true);
			return { success: true };
		} catch (error) {
			return { success: false, error };
		}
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
