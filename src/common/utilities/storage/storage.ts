import type { CacheEntry } from "@common/utilities/storage/cache.ts";
import type { Database, DatabaseKey, RecursivePartial, Writable } from "@common/utilities/storage/database.ts";
import { DEFAULT_STORAGE } from "@common/utilities/storage/default-database.ts";
import { noop } from "@common/utilities/utilities.ts";

type ChangeFunction<K extends DatabaseKey> = (database: Database[K]) => void;

export abstract class TornToolsStorage {
	abstract get(): Promise<Database>;
	abstract get<K extends DatabaseKey>(key: K): Promise<Database[K]>;
	abstract get<K extends readonly DatabaseKey[]>(keys: K): Promise<{ [I in keyof K]: K[I] extends DatabaseKey ? Database[K[I]] : never }>;

	abstract set(object: { [key: string]: any }): Promise<void>;

	abstract remove(key: string | string[]): Promise<void>;

	abstract clear(): Promise<void>;

	abstract setCacheEntries(entries: CacheEntry[]): Promise<void>;

	abstract clearCache(section?: string): Promise<void>;

	private readonly keyLocks = new Map<DatabaseKey, Promise<unknown>>();

	private async withKeyLock<T>(key: DatabaseKey, fn: () => Promise<T>): Promise<T> {
		const previous = this.keyLocks.get(key) ?? Promise.resolve();
		const current = previous.then(fn, fn);

		this.keyLocks.set(key, current.catch(noop));

		return await current;
	}

	async update<K extends DatabaseKey>(key: K, fn: ChangeFunction<K>): Promise<void> {
		await this.withKeyLock(key, async () => {
			const database = await this.get(key);
			fn(database);
			await this.set({ [key]: database });
		});
	}

	async change(object: RecursivePartial<Writable<Database>>): Promise<void> {
		const keys = Object.keys(object) as DatabaseKey[];
		for (const key of keys) {
			await this.withKeyLock(key, async () => {
				const data = this.recursive(await this.get(key), object[key]);

				await this.set({ [key]: data });
			});
		}
	}

	private recursive(parent: any, toChange: any) {
		for (const key in toChange) {
			if (
				parent &&
				typeof parent === "object" &&
				!Array.isArray(parent[key]) &&
				key in parent &&
				typeof toChange[key] === "object" &&
				!Array.isArray(toChange[key]) &&
				toChange[key] !== null
			) {
				parent[key] = this.recursive(parent[key], toChange[key]);
			} else if (parent && typeof parent === "object") {
				const value = toChange[key];
				parent[key] = Array.isArray(value) ? Array.from(value) : value;
			} else {
				parent = { [key]: toChange[key] };
			}
		}
		return parent;
	}

	abstract reset(): Promise<void>;
	abstract reset(key: "attackHistory" | "stakeouts" | "factionStakeouts"): Promise<void>;

	abstract getSize(): Promise<number>;

	async getKeys(): Promise<DatabaseKey[]> {
		return Object.keys(DEFAULT_STORAGE) as DatabaseKey[];
	}
}

/**
 * Reads the given keys, falling back to reading them one by one.
 *
 * Firefox rejects a multi-key get when a single value is corrupt, which gives no clue about the offending key.
 * Reading them individually recovers everything that is still readable and reports the ones that aren't.
 */
export async function getStorageValues<K extends DatabaseKey>(
	storage: Pick<TornToolsStorage, "get">,
	keys: K[],
): Promise<{ values: unknown[]; unreadable: K[] }> {
	try {
		return { values: (await storage.get(keys)) as unknown[], unreadable: [] };
	} catch {
		const values: unknown[] = [];
		const unreadable: K[] = [];

		for (const key of keys) {
			try {
				values.push(await storage.get(key));
			} catch {
				values.push(undefined);
				unreadable.push(key);
			}
		}

		return { values, unreadable };
	}
}
