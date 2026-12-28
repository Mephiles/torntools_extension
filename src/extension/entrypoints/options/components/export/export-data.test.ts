import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";

const CORRUPTED_STORAGE_ERROR = "An unexpected error occurred";

let data: Record<string, unknown> = {};
let corruptedKeys = new Set<string>();

const throwIfCorrupted = (keys: string[]) => {
	if (keys.some((key) => corruptedKeys.has(key))) throw new Error(CORRUPTED_STORAGE_ERROR);
};

const localStorage = {
	get: mock(async (keys?: string | string[] | null) => {
		if (keys === undefined || keys === null) {
			if (corruptedKeys.size) throw new Error(CORRUPTED_STORAGE_ERROR);
			return { ...data };
		}

		const list = Array.isArray(keys) ? keys : [keys];
		throwIfCorrupted(list);

		return Object.fromEntries(list.filter((key) => key in data).map((key) => [key, data[key]]));
	}),
	set: mock(async (items: Record<string, unknown>) => Object.assign(data, items)),
	remove: mock(async (keys: string | string[]) => (Array.isArray(keys) ? keys : [keys]).forEach((key) => delete data[key])),
	clear: mock(async () => {
		data = {};
		corruptedKeys.clear();
	}),
	// Firefox's getBytesInUse() internally does a whole-area get(), so it rejects when any value is corrupt.
	getBytesInUse: mock(async () => {
		if (corruptedKeys.size) throw new Error(CORRUPTED_STORAGE_ERROR);
		return 1234;
	}),
};

mock.module("wxt/browser", () => ({
	browser: { storage: { local: localStorage }, runtime: { getManifest: () => ({ version: "9.9.9" }) } },
}));

import { setRuntimeInformation, setTTStorage } from "@common/utilities/context.ts";
import { TTExtensionStorage } from "@/runtime/extension-storage.ts";
import { getExportData } from "./export-data.ts";

const realNavigator = globalThis.navigator;

beforeEach(() => {
	setRuntimeInformation({ getVersion: () => "9.9.9" } as any);
	setTTStorage(new TTExtensionStorage());
	data = { settings: { logLevel: "debug" }, api: { torn: { key: null } }, localdata: { something: 1 } };
	Object.defineProperty(globalThis, "navigator", {
		value: { userAgent: "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0" },
		configurable: true,
	});
});

afterEach(() => {
	Object.defineProperty(globalThis, "navigator", { value: realNavigator, configurable: true });
});

describe("getExportData with corrupted storage", () => {
	it("omits the size when it cannot be read", async () => {
		corruptedKeys = new Set(["settings"]);

		const result = await getExportData(false, true);

		expect("space" in result.client).toBe(false);
		expect(JSON.stringify(result)).not.toContain("space");
		expect(result.database["settings-corrupted"]).toBeNull();
		expect(result.corrupted).toEqual(["settings"]);
	});

	it("includes the size when it can be read", async () => {
		corruptedKeys = new Set();

		const result = await getExportData(false, true);

		expect(result.client.space).toBeGreaterThan(1000);
	});
});
