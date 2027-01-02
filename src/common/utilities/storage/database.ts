import { RUNTIME_INFORMATION, RUNTIME_STORAGE, ttStorage } from "@common/utilities/context.ts";
import { logger, setLogLevel } from "@common/utilities/logging/logger.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import type { DatabaseCache } from "@common/utilities/storage/cache.ts";
import { DEFAULT_STORAGE, DefaultSetting, getDefaultStorage } from "@common/utilities/storage/default-database.ts";
import type { DefaultStorageType } from "@common/utilities/storage/default-database.ts";
import { executeMigrationScripts, MIGRATIONS } from "@common/utilities/storage/migrations.ts";
import { filterAppliedMigrations, isPreciousKey, readStorage, recoverStorage } from "@common/utilities/storage/recovery.ts";
import type { StorageProblem } from "@common/utilities/storage/recovery.ts";

export type RecursivePartial<T> = T extends (infer U)[] ? RecursivePartial<U>[] : T extends object ? { [P in keyof T]?: RecursivePartial<T[P]> } : T;
export type Writable<T> = T extends object ? { -readonly [K in keyof T]: Writable<T[K]> } : T;

export type DatabaseSettings = Writable<DefaultStorageType["settings"]>;
export type DatabaseFilters = Writable<DefaultStorageType["filters"]>;
type DatabaseVersion = Writable<DefaultStorageType["version"]>;
export type DatabaseApi = Writable<DefaultStorageType["api"]>;
export type DatabaseUserdata = Writable<DefaultStorageType["userdata"]>;
export type DatabaseTorndata = Writable<DefaultStorageType["torndata"]>;
export type DatabaseStakeouts = Writable<DefaultStorageType["stakeouts"]>;
export type DatabaseAttackHistory = Writable<DefaultStorageType["attackHistory"]>;
export type DatabaseNotes = Writable<DefaultStorageType["notes"]>;
export type DatabaseFactiondata = Writable<DefaultStorageType["factiondata"]>;
export type DatabaseCompanydata = Writable<DefaultStorageType["companydata"]>;
type DatabaseQuick = Writable<DefaultStorageType["quick"]>;
export type DatabaseLocaldata = Writable<DefaultStorageType["localdata"]>;
export type DatabaseNpcs = Writable<DefaultStorageType["npcs"]>;
export type DatabaseNotificationHistory = Writable<DefaultStorageType["notificationHistory"]>;
export type DatabaseStockdata = Writable<DefaultStorageType["stockdata"]>;
export type DatabaseFactionStakeouts = Writable<DefaultStorageType["factionStakeouts"]>;
type DatabaseNotifications = Writable<DefaultStorageType["notifications"]>;
type DatabaseMigrations = Writable<DefaultStorageType["migrations"]>;

export interface Database {
	settings: DatabaseSettings;
	filters: DatabaseFilters;
	version: DatabaseVersion;
	api: DatabaseApi;
	userdata: DatabaseUserdata;
	torndata: DatabaseTorndata;
	stakeouts: DatabaseStakeouts;
	attackHistory: DatabaseAttackHistory;
	notes: DatabaseNotes;
	factiondata: DatabaseFactiondata;
	companydata: DatabaseCompanydata;
	quick: DatabaseQuick;
	localdata: DatabaseLocaldata;
	npcs: DatabaseNpcs;
	notificationHistory: DatabaseNotificationHistory;
	stockdata: DatabaseStockdata;
	factionStakeouts: DatabaseFactionStakeouts;
	notifications: DatabaseNotifications;
	cache: DatabaseCache;
	migrations: DatabaseMigrations;
	time: number | null;
}

export type DatabaseKey = keyof Database;

export let settings: DatabaseSettings;
export let filters: DatabaseFilters;
export let version: DatabaseVersion;
export let api: DatabaseApi;
export let userdata: DatabaseUserdata;
export let torndata: DatabaseTorndata;
export let stakeouts: DatabaseStakeouts;
export let attackHistory: DatabaseAttackHistory;
export let notes: DatabaseNotes;
export let factiondata: DatabaseFactiondata;
export let companydata: DatabaseCompanydata;
export let quick: DatabaseQuick;
export let localdata: DatabaseLocaldata;
export let npcs: DatabaseNpcs;
export let notificationHistory: DatabaseNotificationHistory;
export let stockdata: DatabaseStockdata;
export let factionStakeouts: DatabaseFactionStakeouts;
export let notifications: DatabaseNotifications;
export let migrations: DatabaseMigrations;

type StorageListener<T> = (oldValue: T, newValue: T) => void;

interface StorageListeners {
	settings: StorageListener<DatabaseSettings>[];
	filters: StorageListener<DatabaseFilters>[];
	version: StorageListener<DatabaseVersion>[];
	userdata: StorageListener<DatabaseUserdata>[];
	torndata: StorageListener<DatabaseTorndata>[];
	attackHistory: StorageListener<DatabaseAttackHistory>[];
	stakeouts: StorageListener<DatabaseStakeouts>[];
	factionStakeouts: StorageListener<DatabaseFactionStakeouts>[];
	factiondata: StorageListener<DatabaseFactiondata>[];
	companydata: StorageListener<DatabaseCompanydata>[];
	localdata: StorageListener<DatabaseLocaldata>[];
	api: StorageListener<DatabaseApi>[];
	npcs: StorageListener<DatabaseNpcs>[];
	stockdata: StorageListener<DatabaseStockdata>[];
	notificationHistory: StorageListener<DatabaseNotificationHistory>[];
}

export const storageListeners: StorageListeners = {
	settings: [],
	filters: [],
	version: [],
	userdata: [],
	torndata: [],
	attackHistory: [],
	stakeouts: [],
	factionStakeouts: [],
	factiondata: [],
	companydata: [],
	localdata: [],
	api: [],
	npcs: [],
	stockdata: [],
	notificationHistory: [],
} as const;

let databaseLoaded = false;
let databaseLoadPromise: Promise<Omit<Database, "time">> | null = null;

/** Sections that could not be repaired and need a decision from the user. */
let storageProblems: StorageProblem[] = [];
let storageRepairs: StorageProblem[] = [];

export function getStorageProblems(): StorageProblem[] {
	return storageProblems;
}

/** Sections that were dropped and reset while loading, so the UI can tell the user what it lost. */
export function getStorageRepairs(): StorageProblem[] {
	return storageRepairs;
}

function getRecoveredValue(key: DatabaseKey): unknown {
	if (key === "migrations") return filterAppliedMigrations(MIGRATIONS, RUNTIME_INFORMATION.getVersion());
	return getDefaultStorage(DEFAULT_STORAGE)[key];
}

export async function loadDatabase(force = false): Promise<Omit<Database, "time">> {
	if (databaseLoaded && !force) {
		return {
			settings,
			filters,
			version,
			userdata,
			stakeouts,
			factionStakeouts,
			notes,
			factiondata,
			companydata,
			localdata,
			cache: ttCache.cache,
			api,
			npcs,
			torndata,
			notificationHistory,
			attackHistory,
			quick,
			stockdata,
			notifications,
			migrations,
		};
	}

	// If a load is already in progress, wait for it instead of polling.
	if (databaseLoadPromise) return await databaseLoadPromise;

	databaseLoadPromise = (async () => {
		const { database, problems } = await readStorage(ttStorage);
		const remainingProblems = await recoverStorage(ttStorage, database, problems, getRecoveredValue);
		storageProblems = remainingProblems;
		storageRepairs = problems.filter((problem) => !remainingProblems.includes(problem));
		populateDatabaseVariables(database as Database);
		logger.debug("Database loaded.");
		return database as Omit<Database, "time">;
	})();

	try {
		const result = await databaseLoadPromise;
		databaseLoaded = true;
		databaseLoadPromise = null;
		return result;
	} catch (error) {
		databaseLoadPromise = null;
		throw error;
	}
}

// oxlint-disable-next-line no-unused-vars — might only be temporary unused
export async function migrateDatabase(force = false, options: { skipSharedSettings?: boolean } = {}): Promise<void> {
	try {
		const { database: loadedStorage, problems } = await readStorage(ttStorage);

		if (!loadedStorage || !Object.keys(loadedStorage).length) {
			logger.info("Fresh installation detected, setting up default storage.");
			await ttStorage.reset();
			await loadDatabase();
			return;
		}

		const storedVersion = loadedStorage?.version?.current || "5.0.0";
		const currentVersion = RUNTIME_INFORMATION.getVersion();

		if (problems.some((problem) => problem.key === "migrations")) {
			loadedStorage.migrations = filterAppliedMigrations(MIGRATIONS, currentVersion);
		}

		// A corrupt precious section is only ever replaced with the user's consent, so it is left untouched here.
		const unreadablePreciousKeys = problems.filter((problem) => problem.class === "unreadable" && isPreciousKey(problem.key)).map((problem) => problem.key);

		logger.info(`Migration check: ${storedVersion} -> ${currentVersion}`);

		// if (!force && toNumericVersion(storedVersion) >= toNumericVersion(currentVersion)) {
		// 	console.log("TT - No migration needed, using existing storage.");
		// 	populateDatabaseVariables(loadedStorage);
		// 	return;
		// }

		const migratedStorage: Database = convertStorage(loadedStorage, DEFAULT_STORAGE);
		await executeMigrationScripts(migratedStorage, loadedStorage);

		migratedStorage.version.current = currentVersion;

		const toWrite: Partial<Database> = { ...migratedStorage };
		unreadablePreciousKeys.forEach((key) => delete toWrite[key]);
		if (options.skipSharedSettings) {
			delete toWrite.settings;
			delete toWrite.api;
		}

		await ttStorage.set(toWrite);

		populateDatabaseVariables(migratedStorage);

		logger.debug("Database migration completed successfully.");
	} catch (error) {
		logger.error("Database migration failed:", error);
		await loadDatabase();
	}
}

function convertStorage(oldStorage: any, defaultStorage: any): any {
	const newStorage: any = {};

	for (const key in defaultStorage) {
		if (!oldStorage) oldStorage = {};

		const defaultValue = defaultStorage[key];
		const oldValue = key in oldStorage ? oldStorage[key] : undefined;
		if (typeof defaultValue === "object" && defaultValue !== null) {
			if (defaultValue instanceof DefaultSetting) {
				newStorage[key] = migrateDefaultSetting(oldValue ?? {}, defaultValue);
			} else {
				newStorage[key] = convertStorage(oldValue ?? {}, defaultValue);
			}
		} else {
			newStorage[key] = oldValue ?? defaultValue;
		}
	}

	return newStorage;
}

function migrateDefaultSetting(oldValue: any, setting: DefaultSetting<any>): any {
	if (isValidSettingValue(oldValue, setting)) {
		return oldValue;
	}

	if (setting.defaultValue !== null) {
		return typeof setting.defaultValue === "function" ? setting.defaultValue() : setting.defaultValue;
	}

	return null;
}

function isValidSettingValue(value: any, setting: DefaultSetting<any>): boolean {
	if (setting.type === "array") {
		if (!Array.isArray(value)) return false;
	} else if (typeof value !== setting.type) {
		return false;
	}

	return setting.validate ? setting.validate(value) : true;
}

function populateDatabaseVariables(database: Database) {
	settings = database.settings;
	setLogLevel(settings?.logLevel);
	filters = database.filters;
	version = database.version;
	api = database.api;
	userdata = database.userdata;
	torndata = database.torndata;
	localdata = database.localdata;
	stakeouts = database.stakeouts;
	attackHistory = database.attackHistory;
	notes = database.notes;
	factiondata = database.factiondata;
	companydata = database.companydata;
	quick = database.quick;
	npcs = database.npcs;
	stockdata = database.stockdata;
	factionStakeouts = database.factionStakeouts;
	notificationHistory = database.notificationHistory;
	notifications = database.notifications;
	migrations = database.migrations;

	ttCache.cache = database.cache ?? {};
}

export async function initializeDatabase() {
	await loadDatabase().catch((reason) => logger.error("Failed to load database.", reason));
	initializeDatabaseListener();
}

let initializedDatabaseListeners = false;

export function initializeDatabaseListener() {
	if (initializedDatabaseListeners) return;

	RUNTIME_STORAGE.addChangeListener((changes, area) => {
		if (area === "local") {
			for (const key in changes) {
				switch (key) {
					case "cacheVersion":
						void ttStorage.get("cache").then((cache) => ttCache.syncCache(cache ?? {}));
						break;
					case "notesVersion":
						void ttStorage.get("notes").then((storedNotes) => {
							if (storedNotes) notes = storedNotes;
						});
						break;
					case "settings":
						settings = changes.settings.newValue as DatabaseSettings;
						setLogLevel(settings?.logLevel);
						break;
					case "filters":
						filters = changes.filters.newValue as DatabaseFilters;
						break;
					case "version":
						version = changes.version.newValue as DatabaseVersion;
						break;
					case "userdata":
						userdata = changes.userdata.newValue as DatabaseUserdata;
						break;
					case "api":
						api = changes.api.newValue as DatabaseApi;
						break;
					case "torndata":
						torndata = changes.torndata.newValue as DatabaseTorndata;
						break;
					case "stakeouts":
						stakeouts = changes.stakeouts.newValue as DatabaseStakeouts;
						break;
					case "attackHistory":
						attackHistory = changes.attackHistory.newValue as DatabaseAttackHistory;
						break;
					case "notes":
						notes = (changes.notes.newValue as DatabaseNotes | undefined) ?? (getDefaultStorage(DEFAULT_STORAGE).notes as DatabaseNotes);
						break;
					case "factiondata":
						factiondata = changes.factiondata.newValue as DatabaseFactiondata;
						break;
					case "companydata":
						companydata = changes.companydata.newValue as DatabaseCompanydata;
						break;
					case "quick":
						quick = changes.quick.newValue as DatabaseQuick;
						break;
					case "localdata":
						localdata = changes.localdata.newValue as DatabaseLocaldata;
						break;
					case "cache":
						ttCache.cache = changes.cache.newValue as DatabaseCache;
						break;
					case "npcs":
						npcs = changes.npcs.newValue as DatabaseNpcs;
						break;
					case "stockdata":
						stockdata = changes.stockdata.newValue as DatabaseStockdata;
						break;
					case "notificationHistory":
						notificationHistory = changes.notificationHistory.newValue as DatabaseNotificationHistory;
						break;
					case "notifications":
						notifications = changes.notifications.newValue as DatabaseNotifications;
						break;
					case "factionStakeouts":
						factionStakeouts = changes.factionStakeouts.newValue as DatabaseFactionStakeouts;
						break;
				}
				if (hasStorageListener(key)) {
					storageListeners[key].forEach((listener: StorageListener<any>) => listener(changes[key].oldValue, changes[key].newValue));
				}
			}
		}
	});
	initializedDatabaseListeners = true;
}

function hasStorageListener(key: string): key is keyof StorageListeners {
	return key in storageListeners;
}

export function setUserdata(data: DatabaseUserdata) {
	userdata = data;
}

export function setStockdata(data: DatabaseStockdata) {
	stockdata = data;
}

export function setFactiondata(data: DatabaseFactiondata) {
	factiondata = data;
}

export function setCompanydata(data: DatabaseCompanydata) {
	companydata = data;
}

export function setTorndata(data: DatabaseTorndata) {
	torndata = data;
}

export function setNotificationHistory(data: DatabaseNotificationHistory) {
	notificationHistory = data;
}

export function setLocaldata(data: DatabaseLocaldata) {
	localdata = data;
}

export function setFilters(data: DatabaseFilters) {
	filters = data;
}

/** Drops a section the user explicitly agreed to lose. */
export async function discardStorageSection(key: DatabaseKey): Promise<void> {
	if (!isPreciousKey(key)) throw new Error(`'${key}' is repaired automatically and cannot be discarded.`);

	await ttStorage.remove(key);
	await ttStorage.set({ [key]: getDefaultStorage(DEFAULT_STORAGE)[key] });
	await loadDatabase(true);
}
