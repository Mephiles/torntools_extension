import { OFFLOAD_SERVICE, ttStorage } from "@common/utilities/context.ts";
import type { Database, DatabaseNotes } from "@common/utilities/storage/database.ts";
import type { FactionStakeoutEntry, StakeoutData, StoredUserdata } from "@common/utilities/storage/default-database.ts";
import { dedupeById, toNumericVersion, noop } from "@common/utilities/utilities.ts";
import type { SavedCustomLink } from "@features/custom-links/custom-links.ts";
import type { QuickItemId } from "@features/quick-items/shared/quick-items-common.ts";
import { SPECIAL_MEDICAL_HOSPITAL, SPECIAL_MEDICAL_LIFE } from "@features/quick-items/shared/special-actions.ts";
import type { UserAlias } from "@features/user-alias/alias.ts";
import { browser } from "wxt/browser";

export interface StoredMigration {
	id: string;
}

export interface MigrationScript {
	id: string;
	version: string;
	execute: (database: Database, flags: MigrationFlags, oldStorage: any) => void | Promise<void>;
}

export interface MigrationFlags {
	updateUserdata: boolean;
	updateFactiondata: boolean;
	updateCompanydata: boolean;
	updateStockdata: boolean;
	updateTorndata: boolean;
	clearCache: boolean;
}

export const MIGRATIONS: MigrationScript[] = [
	{
		id: "43fae1f2-5568-4ae5-b12f-f3625e1e58c6",
		version: "9.0.0",
		execute(database, _flags, _oldStorage) {
			database.cache["personal-stats"] = {};
		},
	},
	{
		id: "b194a6d5-4230-4b03-8a8b-bebd7c431cc9",
		version: "9.0.0",
		execute(database, _flags, _oldStorage) {
			database.settings.pages.api.autoDemo = false;
		},
	},
	{
		id: "b0f539ba-41f8-4eed-93e2-e8523f7c49a5",
		version: "9.0.1",
		execute(database, _flags, oldStorage) {
			const oldCustomLinks: { href: string; location: string; name: string; newTab: boolean; preset: string }[] = oldStorage?.settings?.customLinks ?? [];

			database.settings.customLinks = oldCustomLinks.map<SavedCustomLink>((link) => {
				return link.preset && link.preset !== "custom"
					? {
							newTab: link.newTab,
							location: link.location,
							name: link.name,
							preset: link.preset,
						}
					: {
							newTab: link.newTab,
							location: link.location,
							name: link.name,
							href: link.href,
						};
			});
		},
	},
	{
		id: "360b1f70-c78b-44c1-b217-24bd6b398bac",
		version: "9.0.5",
		execute(database, _flags, oldStorage) {
			if (!oldStorage?.settings?.userAlias || Array.isArray(oldStorage.settings.userAlias)) return;

			const oldUserAliases: Record<string, { name: string; alias: string }> = oldStorage.settings.userAlias;

			database.settings.userAlias = Object.entries(oldUserAliases).map<UserAlias>(([id, { alias, name }]) => {
				const idMatch = id.match(/^(\d+)$/);

				return idMatch ? { userId: parseInt(idMatch[0]), userName: name, alias: alias } : { userId: -1, userName: name, alias: alias, incorrectId: id };
			});
		},
	},
	{
		id: "95c020eb-2c75-4bbe-8fe9-64f96f108f48",
		version: "9.0.5",
		execute(database, _flags, oldStorage) {
			if (!oldStorage?.settings?.pages?.popup?.defaultTab) return;

			if (oldStorage.settings.pages.popup.defaultTab === "stocks") {
				database.settings.pages.popup.defaultTab = "stocksOverview";
			} else if (oldStorage.settings.pages.popup.defaultTab === "market") {
				database.settings.pages.popup.defaultTab = "marketSearch";
			}
		},
	},
	{
		id: "96356911-fecd-4b79-9825-ee5ad422c8fe",
		version: "9.0.5",
		execute(database, _flags, oldStorage) {
			if (typeof oldStorage?.settings?.pages?.popup.hoverBarTime !== "boolean") return;

			database.settings.pages.popup.fullBarTime = oldStorage.settings.pages.popup.hoverBarTime;
		},
	},
	{
		id: "7396191c-35a9-4d92-905a-0e411f9a6823",
		version: "9.0.5",
		execute(_database, _flags, _oldStorage) {
			void ttStorage.remove("usage");
		},
	},
	{
		id: "d3e6e03a-698d-4df4-9062-4d3c9ce9d479",
		version: "9.0.5",
		execute(database, _flags, oldStorage) {
			if (!oldStorage?.filters?.travel?.categories?.includes("other")) return;

			database.filters.travel.categories = [...oldStorage.filters.travel.categories, "defensive"];
		},
	},
	{
		id: "700848e9-ee48-42ce-b8b1-893cb471cfe4",
		version: "9.0.6",
		execute(_database, flags, _oldStorage) {
			flags.clearCache = true;
		},
	},
	{
		id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
		version: "9.0.6",
		execute(database, _flags, oldStorage) {
			const oldStakeouts = oldStorage?.stakeouts;
			if (!oldStakeouts || typeof oldStakeouts !== "object") return;

			const reservedKeys = new Set(["order", "date", "list"]);
			const oldOrder: string[] = oldStakeouts.order ?? [];
			const list: StakeoutData[] = [];

			Object.entries(oldStakeouts)
				.filter((entry): boolean => !reservedKeys.has(entry[0]))
				.forEach(([id, data]) => {
					const orderIndex = oldOrder.indexOf(id);
					list.push({ ...(data as StakeoutData), id: parseInt(id), order: orderIndex !== -1 ? orderIndex : Date.now() });
				});

			database.stakeouts.list = list;
		},
	},
	{
		id: "b2c3d4e5-f6a7-8901-bcde-f12345678901",
		version: "9.0.6",
		execute(database, _flags, oldStorage) {
			const oldFactionStakeouts = oldStorage?.factionStakeouts;
			if (!oldFactionStakeouts || typeof oldFactionStakeouts !== "object") return;

			const reservedKeys = new Set(["date", "list"]);
			const list: FactionStakeoutEntry[] = [];

			Object.entries(oldFactionStakeouts)
				.filter((entry): boolean => !reservedKeys.has(entry[0]))
				.forEach(([id, data]) => {
					list.push({
						...(data as FactionStakeoutEntry),
						id: parseInt(id),
						order: Date.now(),
					});
				});

			database.factionStakeouts.list = list;
		},
	},
	{
		id: "16d7de5c-e9ad-4060-966e-49b4252301c5",
		version: "9.0.7",
		execute(_database, _flags, _oldStorage) {
			OFFLOAD_SERVICE.reinitializeTimers().catch(noop);
		},
	},
	{
		id: "a1b8db49-f255-43fc-b3b8-dc82b8c072b1",
		version: "9.0.9",
		execute(database, _flags, oldStorage) {
			const owner: number = (oldStorage.userdata as StoredUserdata)?.profile?.id;
			if (!owner) return;

			database.api.torn.owner = owner;
		},
	},
	{
		id: "8a88db28-d02c-4b08-a672-bb73394b5ae4",
		version: "9.0.12",
		execute(_database, _flags, _oldStorage) {
			OFFLOAD_SERVICE.reinitializeTimers().catch(noop);
		},
	},
	{
		id: "19384047-faaa-4894-a0bb-1695b964a125",
		version: "9.0.14",
		execute(_database, flags, _oldStorage) {
			flags.updateStockdata = true;
		},
	},
	{
		id: "b2102994-0920-4586-8259-0e5beedc7f13",
		version: "9.1.0",
		execute(database, _flags, oldStorage) {
			if (oldStorage.api.torn.owner) return;

			const owner: number = (oldStorage.userdata as StoredUserdata)?.profile?.id;
			if (!owner) return;

			database.api.torn.owner = owner;
		},
	},
	{
		id: "8f883a44-fa45-407b-bdc7-18c6982ab108",
		version: "9.1.0",
		execute(database, _flags, _oldStorage) {
			database.cache["stats-estimate"] = {};
		},
	},
	{
		id: "787edc7c-9b68-4d4f-9d8f-7f58b33e8d60",
		version: "9.1.2",
		execute(database, _flags, oldStorage) {
			if (oldStorage?.quick?.items?.length) {
				const items: { id: number }[] = oldStorage.quick.items;

				database.quick.items = items.map((item) => {
					let id: QuickItemId = item.id;
					if (id === 100_000) id = SPECIAL_MEDICAL_HOSPITAL;
					else if (id === 100_001) id = SPECIAL_MEDICAL_LIFE;

					return { id };
				});
			}
		},
	},
	{
		id: "05b6eaf3-790b-46e6-bbad-53d19e3ba164",
		version: "9.1.2",
		execute(database, _flags, _oldStorage) {
			delete database.cache.bankInterest;
		},
	},
	{
		id: "c891348c-4b9c-40ca-b3b0-e3aafddfce31",
		version: "9.1.2",
		execute(_database, flags, _oldStorage) {
			flags.updateUserdata = true;
		},
	},
	{
		id: "eeab9515-6575-4043-b62c-05c16cd4843c",
		version: "9.2.0",
		async execute(database, _flags, _oldStorage) {
			// Read the cache from the storage directly, as otherwise it will be based on the IndexedDB storage.
			const legacy = await browser.storage.local.get("cache");
			if (typeof legacy?.cache !== "object" || !legacy.cache) return;

			database.cache = legacy.cache;
			await browser.storage.local.remove("cache");
		},
	},
	{
		id: "9f2e7b2c-c345-4e56-92a2-d26452a3b04f",
		version: "9.3.3",
		execute(database, _flags, oldStorage) {
			const threshold = oldStorage?.settings?.pages?.itemmarket?.highlightCheapItems;
			if (typeof threshold !== "number" || !Number.isFinite(threshold)) {
				database.settings.pages.itemmarket.highlightCheapItems = null;
			}
		},
	},
	{
		id: "e24f887f-9cc9-4c9d-a182-4fd61daac07c",
		version: "9.3.3",
		execute(database, _flags, _oldStorage) {
			database.notificationHistory.slice(0, 100);
		},
	},
	{
		id: "5380d85e-361d-47b1-9a10-7f3eb6128876",
		version: "9.3.3",
		execute(database, _flags, _oldStorage) {
			Object.entries(database.notes.profile)
				.filter(([, note]) => !note.text)
				.forEach(([userId]) => delete database.notes.profile[userId]);
		},
	},
	{
		id: "7c4f2d19-3b8e-4a5d-9f27-c6e1b0a83d54",
		version: "9.3.3",
		async execute(database, _flags, _oldStorage) {
			// Read the notes from the storage directly, as otherwise it will be based on the IndexedDB storage.
			const legacy = await browser.storage.local.get("notes");
			if (typeof legacy?.notes !== "object" || !legacy.notes) return;

			database.notes = legacy.notes as DatabaseNotes;
			await browser.storage.local.remove("notes");
			await browser.storage.local.set({ "notes-backup": JSON.stringify(legacy.notes) });
		},
	},
	{
		id: "f0d594dc-0b03-4756-a5b9-5933d5603044",
		version: "9.4.0",
		execute(_database, flags, _oldStorage) {
			flags.updateTorndata = true;
		},
	},
	{
		id: "af425d4e-24b2-42ac-a7cd-b075bb13b88d",
		version: "9.4.2",
		execute(database, _flags, _oldStorage) {
			return clearCacheSection(database, "xid--temp");
		},
	},
	{
		id: "2c9b7f61-4d0e-4a83-9c5e-8f17b6a0d532",
		version: "9.4.2",
		execute(database, _flags, _oldStorage) {
			database.stakeouts.list = dedupeById(database.stakeouts.list);
			database.factionStakeouts.list = dedupeById(database.factionStakeouts.list);
		},
	},
	{
		id: "e45c3ae9-ede4-4129-85c0-749cb20d73f1",
		version: "9.4.2",
		execute(_database, flags, _oldStorage) {
			flags.updateFactiondata = true;
		},
	},
	{
		id: "86213301-2879-46d7-aab5-9b7174729faa",
		version: "9.5.0",
		execute(database, _flags, _oldStorage) {
			database.settings.notifications.types.npcs = dedupeById(database.settings.notifications.types.npcs);
		},
	},
];

function clearCacheSection(database: Database, section: string): Promise<void> {
	delete database.cache[section];
	// The migration result is written back as upserts, so the section has to be removed from the IDB store explicitly.
	return ttStorage.clearCache(section);
}

export async function executeMigrationScripts(storage: Database, oldStorage: any) {
	const migrations = MIGRATIONS.filter(({ version }) => toNumericVersion(version) >= toNumericVersion(storage.version.initial)).filter(
		({ id }) => !storage.migrations.map(({ id }) => id).includes(id),
	);

	const flags: MigrationFlags = {
		updateUserdata: false,
		updateFactiondata: false,
		updateCompanydata: false,
		updateStockdata: false,
		updateTorndata: false,
		clearCache: false,
	};

	for (const migration of migrations) {
		await migration.execute(storage, flags, oldStorage);
		storage.migrations.push({ id: migration.id });
	}

	if (flags.updateUserdata) {
		storage.userdata.date = 0;
		storage.userdata.dateBasic = 0;
		storage.userdata.datePassive = 0;
	}
	if (flags.updateFactiondata) storage.factiondata.date = 0;
	if (flags.updateCompanydata) storage.companydata.date = 0;
	if (flags.updateStockdata) storage.stockdata.date = 0;
	if (flags.updateTorndata) storage.torndata.date = 0;
	if (flags.clearCache) storage.cache = {};
}
