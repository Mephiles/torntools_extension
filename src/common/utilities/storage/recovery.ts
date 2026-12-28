import type {
	Database,
	DatabaseCompanydata,
	DatabaseFactiondata,
	DatabaseKey,
	DatabaseStockdata,
	DatabaseTorndata,
	DatabaseUserdata,
} from "@common/utilities/storage/database.ts";
import { getStorageValues } from "@common/utilities/storage/storage.ts";
import type { TornToolsStorage } from "@common/utilities/storage/storage.ts";
import { toNumericVersion } from "@common/utilities/utilities.ts";

export type StorageProblemClass = "unreadable" | "malformed";

export interface StorageProblem {
	key: DatabaseKey;
	class: StorageProblemClass;
}

/** Sections that are (re)fetched from Torn, so they can be dropped without asking the user. */
const REGENERABLE_KEYS: DatabaseKey[] = ["userdata", "torndata", "stockdata", "factiondata", "companydata", "cache"];

/** Handled automatically: resetting `version` or `migrations` would re-run migrations over an up-to-date database. */
const SPECIAL_KEYS: DatabaseKey[] = ["version", "migrations"];

export function isRegenerableKey(key: DatabaseKey) {
	return REGENERABLE_KEYS.includes(key);
}

export function isSpecialKey(key: DatabaseKey) {
	return SPECIAL_KEYS.includes(key);
}

/** Losing a precious section is permanent, so it is only ever discarded after an explicit confirmation. */
export function isPreciousKey(key: DatabaseKey) {
	return !isRegenerableKey(key) && !isSpecialKey(key);
}

export type StorageReader = Pick<TornToolsStorage, "get" | "getKeys">;

export interface StorageRead {
	database: Partial<Database>;
	problems: StorageProblem[];
}

/**
 * Reads the database, falling back to per-key reads when the browser rejects the whole-area read because a single value is corrupt.
 */
export async function readStorage(storage: StorageReader): Promise<StorageRead> {
	try {
		const database = (await storage.get()) as Partial<Database>;
		return { database, problems: getMalformedProblems(database) };
	} catch {
		const keys = await storage.getKeys();
		const { values, unreadable } = await getStorageValues(storage, keys);

		const database: Record<string, unknown> = {};
		keys.forEach((key, index) => {
			if (!unreadable.includes(key)) database[key] = values[index];
		});

		return {
			database: database as Partial<Database>,
			problems: [...unreadable.map((key): StorageProblem => ({ key, class: "unreadable" })), ...getMalformedProblems(database as Partial<Database>)],
		};
	}
}

/**
 * Coarse shape checks. They only run when an API key is configured, because before the first fetch the sections are legitimately empty.
 */
function getMalformedProblems(database: Partial<Database>): StorageProblem[] {
	if (!database.api?.torn?.key) return [];

	const checks: [DatabaseKey, (value: any) => boolean][] = [
		["userdata", isUserdataHealthy],
		["torndata", isTorndataHealthy],
		["stockdata", isStockdataHealthy],
		["factiondata", isFactiondataHealthy],
		["companydata", isCompanydataHealthy],
	];

	return checks
		.filter(([key, isHealthy]) => key in database && !isHealthy(database[key as keyof Database]))
		.map(([key]): StorageProblem => ({ key, class: "malformed" }));
}

export function isUserdataHealthy(value: DatabaseUserdata) {
	return typeof value === "object" && value !== null && Object.keys(value).length > 5;
}

export function isTorndataHealthy(value: DatabaseTorndata) {
	return typeof value === "object" && value !== null && "items" in value && Array.isArray(value.items) && value.items.length > 5;
}

export function isStockdataHealthy(value: DatabaseStockdata) {
	return typeof value === "object" && value !== null && "stocks" in value && Array.isArray(value.stocks) && value.stocks.length > 5;
}

export function isFactiondataHealthy(value: DatabaseFactiondata) {
	return typeof value === "object" && value !== null && "access" in value && typeof value.access === "string";
}

export function isCompanydataHealthy(value: DatabaseCompanydata) {
	return typeof value === "object" && value !== null && "access" in value && typeof value.access === "string";
}

export interface StorageWriter extends StorageReader {
	set(object: { [key: string]: any }): Promise<void>;
	remove(key: string | string[]): Promise<void>;
}

/**
 * Repairs everything that can be repaired without losing user data, and returns the problems that need a decision.
 *
 * Regenerable sections are dropped and reset to their defaults; `migrations` is restored through `getValue`.
 */
export async function recoverStorage(
	storage: StorageWriter,
	database: Partial<Database>,
	problems: StorageProblem[],
	getValue: (key: DatabaseKey) => unknown,
): Promise<StorageProblem[]> {
	const remaining: StorageProblem[] = [];

	for (const problem of problems) {
		const value = getValue(problem.key);

		if (isPreciousKey(problem.key)) {
			remaining.push(problem);

			// Kept on disk for the user to decide about, but the extension still needs a usable value to run on.
			(database as Record<string, unknown>)[problem.key] = value;
			continue;
		}

		// A value the browser can't read may also block writes to the area it lives in, so remove it before writing the replacement.
		if (problem.class === "unreadable") await storage.remove(problem.key);
		await storage.set({ [problem.key]: value });
		(database as Record<string, unknown>)[problem.key] = value;
	}

	return remaining;
}

/**
 * Everything up to the running version is assumed to have been applied: replaying old migrations would overwrite live settings.
 */
export function filterAppliedMigrations<T extends { id: string; version: string }>(migrations: T[], currentVersion: string): { id: string }[] {
	return migrations.filter(({ version }) => toNumericVersion(version) <= toNumericVersion(currentVersion)).map(({ id }) => ({ id }));
}
