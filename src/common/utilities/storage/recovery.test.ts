import { describe, expect, it } from "bun:test";
import type { Database, DatabaseKey } from "@common/utilities/storage/database.ts";
import { filterAppliedMigrations, readStorage, recoverStorage } from "@common/utilities/storage/recovery.ts";
import type { StorageProblem } from "@common/utilities/storage/recovery.ts";

const CORRUPTED_STORAGE_ERROR = "An unexpected error occurred";

function createStorage(values: Record<string, unknown>, corrupted: string[] = []) {
	const removed: DatabaseKey[] = [];
	const written: Record<string, unknown>[] = [];

	return {
		removed,
		written,

		async get(keyOrKeys?: string | string[]): Promise<any> {
			const keys = keyOrKeys === undefined ? Object.keys(values) : Array.isArray(keyOrKeys) ? keyOrKeys : [keyOrKeys];

			if (keyOrKeys === undefined) {
				if (corrupted.length) throw new Error(CORRUPTED_STORAGE_ERROR);
				return { ...values };
			}

			if (keys.some((key) => corrupted.includes(key!))) throw new Error(CORRUPTED_STORAGE_ERROR);

			if (Array.isArray(keyOrKeys)) return keyOrKeys.map((key) => values[key]);
			return values[keyOrKeys!];
		},

		async getKeys() {
			return Object.keys(values) as DatabaseKey[];
		},

		async set(object: Record<string, unknown>) {
			written.push(object);
		},

		async remove(key: string | string[]) {
			removed.push(...((Array.isArray(key) ? key : [key]) as DatabaseKey[]));
		},
	};
}

describe("readStorage", () => {
	it("reads the whole area when nothing is corrupt", async () => {
		const storage = createStorage({ settings: { logLevel: "debug" }, quick: { items: [] } });

		const result = await readStorage(storage as any);

		expect(result.problems).toEqual([]);
		expect(result.database.settings as unknown).toEqual({ logLevel: "debug" });
	});

	it("keeps every readable key when the whole read is rejected", async () => {
		const storage = createStorage({ settings: { logLevel: "debug" }, quick: { items: [] }, notes: { sidebar: {} } }, ["quick"]);

		const result = await readStorage(storage as any);

		expect(result.database.settings as unknown).toEqual({ logLevel: "debug" });
		expect(result.database.notes as unknown).toEqual({ sidebar: {} });
		expect("quick" in result.database).toBe(false);
		expect(result.problems).toEqual([{ key: "quick", class: "unreadable" }]);
	});

	it("reports damaged data only when an API key is configured", async () => {
		const corrupted = { api: { torn: { key: "abc" } }, torndata: { items: [] }, quick: { items: [] } };

		const withKey = await readStorage(createStorage(corrupted) as any);
		expect(withKey.problems).toEqual([{ key: "torndata", class: "malformed" }]);

		const withoutKey = await readStorage(createStorage({ ...corrupted, api: { torn: { key: null } } }) as any);
		expect(withoutKey.problems).toEqual([]);
	});
});

describe("recoverStorage", () => {
	const getValue = (key: DatabaseKey) => (key === "migrations" ? [{ id: "applied" }] : { defaulted: key });

	it("drops a regenerable section without asking", async () => {
		const storage = createStorage({});
		const database: Partial<Database> = {};
		const problems: StorageProblem[] = [{ key: "userdata", class: "unreadable" }];

		const remaining = await recoverStorage(storage as any, database, problems, getValue);

		expect(remaining).toEqual([]);
		expect(storage.removed).toEqual(["userdata"]);
		expect(storage.written).toEqual([{ userdata: { defaulted: "userdata" } }]);
		expect(database.userdata as unknown).toEqual({ defaulted: "userdata" });
	});

	it("never drops a precious section", async () => {
		const storage = createStorage({});
		const database: Partial<Database> = {};
		const problems: StorageProblem[] = [{ key: "settings", class: "unreadable" }];

		const remaining = await recoverStorage(storage as any, database, problems, getValue);

		expect(remaining).toEqual(problems);
		expect(storage.removed).toEqual([]);
		expect(storage.written).toEqual([]);
		// Runs on a default in memory, but the stored value is left for the user to decide about.
		expect(database.settings as unknown).toEqual({ defaulted: "settings" });
	});

	it("repairs damaged sections in place", async () => {
		const storage = createStorage({});
		const database: Partial<Database> = { torndata: { items: [] } as any };
		const problems: StorageProblem[] = [{ key: "torndata", class: "malformed" }];

		const remaining = await recoverStorage(storage as any, database, problems, getValue);

		expect(remaining).toEqual([]);
		expect(storage.removed).toEqual([]);
		expect(storage.written).toEqual([{ torndata: { defaulted: "torndata" } }]);
		expect(database.torndata as unknown).toEqual({ defaulted: "torndata" });
	});

	it("restores the migration history through the supplied value", async () => {
		const storage = createStorage({});
		const database: Partial<Database> = {};
		const problems: StorageProblem[] = [{ key: "migrations", class: "unreadable" }];

		await recoverStorage(storage as any, database, problems, getValue);

		expect(storage.written).toEqual([{ migrations: [{ id: "applied" }] }]);
		expect(database.migrations as unknown).toEqual([{ id: "applied" }]);
	});
});

describe("filterAppliedMigrations", () => {
	const migrations = [
		{ id: "old", version: "9.0.0" },
		{ id: "current", version: "9.4.0" },
		{ id: "future", version: "10.0.0" },
	];

	it("assumes everything up to the running version was applied", () => {
		expect(filterAppliedMigrations(migrations, "9.4.3")).toEqual([{ id: "old" }, { id: "current" }]);
	});
});
