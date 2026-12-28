import { ttStorage } from "@common/utilities/context.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import type { Database } from "@common/utilities/storage/database.ts";
import { getStorageValues } from "@common/utilities/storage/storage.ts";
import type { BackgroundService } from "@extension/services/BackgroundService.ts";
import type { ProxyService } from "@webext-core/proxy-service";

type BGService = BackgroundService | ProxyService<BackgroundService>;

export function exposeDebugObjects(backgroundService: BGService) {
	// noinspection JSUnusedGlobalSymbols
	(globalThis as any).DebugFunctions = {
		...(typeof window !== "undefined" ? { fullDataDump } : {}),
		forceUpdateUserdata: () => backgroundService.forceUpdate("userdata"),
		forceUpdateTorndata: () => backgroundService.forceUpdate("torndata"),
		forceUpdateAll: () => forceUpdateAll(backgroundService),
		reinitializeTimers: () => backgroundService.reinitializeTimers(),
		notification: (title: string, message: string) => backgroundService.notification(title, message),
	};
	// noinspection JSUnusedGlobalSymbols
	(globalThis as any).InternalObjects = {
		ttStorage,
		ttCache,
	};
}

export function fullDataDump(reduction: boolean = true) {
	readFullStorage().then((storage) => {
		if (isReadableObject(storage.api)) {
			Object.values(storage.api).forEach((x: any) => {
				if (!x?.key) return;

				if (x.key.startsWith("TS_")) x.key = `TS_<redacted:${x.key.length - 3}>`;
				else x.key = `<redacted:${x.key.length}>`;
			});
		}
		if (reduction) {
			if (isReadableObject(storage.settings) && storage.settings.notifications?.soundCustom) {
				storage.settings.notifications.soundCustom = "<reduced:custom_sound>";
			}
			if (isReadableObject(storage.stockdata)) {
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.stockdata.stocks = `<reduced:${storage.stockdata.stocks?.length ?? "N/A"}>"`;
			}
			if (isReadableObject(storage.torndata)) {
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.torndata.education = `<reduced:${storage.torndata.education?.length ?? "N/A"}>`;
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.torndata.honors = `<reduced:${storage.torndata.honors?.length ?? "N/A"}>`;
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.torndata.medals = `<reduced:${storage.torndata.medals?.length ?? "N/A"}>`;
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.torndata.items = `<reduced:${storage.torndata.items?.length ?? "N/A"}>`;
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.torndata.itemsMap = `<reduced:${(storage.torndata.itemsMap ? Object.keys(storage.torndata.itemsMap).length : null) ?? "N/A"}>`;
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.torndata.stats = `<reduced:${(storage.torndata.stats ? Object.keys(storage.torndata.stats).length : null) ?? "N/A"}>`;
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.torndata.properties = `<reduced:${storage.torndata.properties?.length ?? "N/A"}>`;
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.torndata.calendar.competitions = `<reduced:${storage.torndata.calendar?.competitions?.length ?? "N/A"}>`;
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.torndata.calendar.events = `<reduced:${storage.torndata.calendar?.events?.length ?? "N/A"}>`;
			}
			if (isReadableObject(storage.factiondata) && storage.factiondata.access === "full_access") {
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.factiondata.crimes = `<reduced:${(storage.factiondata.crimes ? Object.values(storage.factiondata.crimes).length : null) ?? "N/A"}>`;
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.factiondata.rankedwars = `<reduced:${storage.factiondata.rankedwars?.length ?? "N/A"}>`;
			}
			if (isReadableObject(storage.companydata) && storage.companydata.access === "director") {
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.companydata.employees = `<reduced:${storage.companydata.employees?.length ?? "N/A"}>`;
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.companydata.stock = `<reduced:${storage.companydata.stock?.length ?? "N/A"}>`;
			}
			if (isReadableObject(storage.notes)) {
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.notes.profile = `<reduced:${(storage.notes.profile ? Object.values(storage.notes.profile).length : null) ?? "N/A"}>`;
			}
			if (isReadableObject(storage.attackHistory)) {
				// @ts-expect-error Modifying a copy of the database for debugging purposes.
				storage.attackHistory.history = `<reduced:${(storage.attackHistory?.history ? Object.keys(storage.attackHistory.history).length : null) ?? "N/A"}>`;
			}

			if (isReadableObject(storage.cache)) {
				Object.keys(storage.cache).forEach((cacheKey) => {
					storage.cache[cacheKey] = `<reduced:${Object.values(storage.cache[cacheKey] ?? {}).length}>`;
				});
			}
		}

		const data = JSON.stringify(storage, null, 4);
		const url = window.URL.createObjectURL(new Blob([data], { type: "octet/stream" }));

		elementBuilder({
			type: "a",
			href: url,
			attributes: { download: "torntools-full-data-dump.json" },
		}).click();

		window.URL.revokeObjectURL(url);
	});
}

function isReadableObject(value: unknown) {
	return typeof value === "object" && value !== null;
}

async function readFullStorage(): Promise<Database> {
	try {
		return await ttStorage.get();
	} catch {
		// Firefox rejects the whole-area read when a single value is corrupt, so read what is still readable key by key.
		const allKeys = await ttStorage.getKeys();
		const { values, unreadable } = await getStorageValues(ttStorage, allKeys);

		const storage: Record<string, unknown> = {};
		allKeys.forEach((key, index) => {
			storage[key] = values[index];
		});
		unreadable.forEach((key) => {
			storage[key] = "<unreadable>";
		});

		return storage as unknown as Database;
	}
}

function forceUpdateAll(backgroundService: BGService) {
	return Promise.all([
		backgroundService.forceUpdate("torndata"),
		backgroundService.forceUpdate("userdata"),
		backgroundService.forceUpdate("stocks"),
		backgroundService.forceUpdate("factiondata"),
	]);
}
