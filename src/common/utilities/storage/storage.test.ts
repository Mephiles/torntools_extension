import { describe, expect, it } from "bun:test";
import { getStorageValues } from "@common/utilities/storage/storage.ts";

const CORRUPTED_STORAGE_ERROR = "An unexpected error occurred";

function createStorage(values: Record<string, unknown>, corrupted: string[] = []) {
	return {
		// Firefox rejects the whole read when any single value is corrupt, including the multi-key variant.
		async get(keyOrKeys?: string | string[]): Promise<any> {
			const keys = Array.isArray(keyOrKeys) ? keyOrKeys : [keyOrKeys];
			if (keys.some((key) => corrupted.includes(key!))) throw new Error(CORRUPTED_STORAGE_ERROR);

			if (Array.isArray(keyOrKeys)) return keyOrKeys.map((key) => values[key]);
			return values[keyOrKeys!];
		},
	};
}

describe("getStorageValues", () => {
	it("returns the values in the requested order", async () => {
		const storage = createStorage({ notes: { profile: {} }, settings: { logLevel: "debug" }, quick: [] });

		const result = await getStorageValues(storage, ["notes", "quick", "settings"]);

		expect(result.values).toEqual([{ profile: {} }, [], { logLevel: "debug" }]);
		expect(result.unreadable).toEqual([]);
	});

	it("recovers the readable values when one key is corrupt", async () => {
		const storage = createStorage({ notes: { profile: {} }, settings: { logLevel: "debug" }, quick: [] }, ["settings"]);

		const result = await getStorageValues(storage, ["notes", "settings", "quick"]);

		expect(result.values).toEqual([{ profile: {} }, undefined, []]);
		expect(result.unreadable).toEqual(["settings"]);
	});

	it("reports every key when the storage is entirely unreadable", async () => {
		const storage = createStorage({}, ["notes", "settings", "quick"]);

		const result = await getStorageValues(storage, ["notes", "settings", "quick"]);

		expect(result.values).toEqual([undefined, undefined, undefined]);
		expect(result.unreadable).toEqual(["notes", "settings", "quick"]);
	});
});
