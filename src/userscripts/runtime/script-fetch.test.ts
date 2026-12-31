import { beforeEach, describe, expect, it, mock } from "bun:test";

const cache: Record<string, Record<string, unknown>> = {};
const api = { torn: { key: null as string | null, owner: null as number | null } };
let fetchCalls = 0;

mock.module("@common/utilities/connections/api-fetcher", () => ({
	fetchData: async () => {
		fetchCalls++;
		return { profile: { id: 42 } };
	},
}));

mock.module("@common/utilities/connections/torn-api/api-key", () => ({
	checkAPIPermission: async () => ({ access: true }),
}));

mock.module("@common/utilities/context", () => ({
	ttStorage: { change: async () => {} },
}));

mock.module("@common/utilities/dom/containers", () => ({
	createContainer: () => ({}),
	removeContainer: () => {},
}));

mock.module("@common/utilities/dom/dom", () => ({
	elementBuilder: () => ({}),
}));

mock.module("@common/utilities/dom/requires", () => ({
	requireElement: async () => ({}),
}));

mock.module("@common/utilities/logging/logger", () => ({
	logger: { warn: () => {} },
}));

mock.module("@common/utilities/storage/cache", () => ({
	ttCache: {
		get: (section: string, key: string) => cache[section]?.[key],
		setIndefinite: (object: Record<string, unknown>, section: string) => {
			cache[section] ??= {};
			Object.assign(cache[section], object);
		},
	},
}));

mock.module("@common/utilities/storage/database", () => ({ api }));

mock.module("@common/utilities/torn", () => ({
	TORNTOOLS_PRIVACY_POLICY: "",
}));

mock.module("@common/utilities/utilities", () => ({
	noop: () => {},
}));

mock.module("@userscripts/utils/script-utils", () => ({
	isPDA: () => false,
}));

mock.module("./script-fetch.module.css", () => ({ default: {} }));

const { requiresAPIKey } = await import("./script-fetch.ts");

beforeEach(() => {
	for (const key of Object.keys(cache)) delete cache[key];
	fetchCalls = 0;
	api.torn.key = null;
	api.torn.owner = null;
});

describe("requiresAPIKey", () => {
	it("caches the api key owner permanently per key", async () => {
		api.torn.key = "key-1";

		await requiresAPIKey();
		expect(fetchCalls).toBe(1);
		expect(api.torn.owner).toBe(42);
		expect(Object.keys(cache["api-key-owner"] ?? {})).toHaveLength(1);
		expect(cache["api-key-owner"]).not.toHaveProperty("key-1");

		api.torn.owner = null;
		await requiresAPIKey();
		expect(fetchCalls).toBe(1);
		expect(api.torn.owner as number | null).toBe(42);

		api.torn.key = "key-2";
		api.torn.owner = null;
		await requiresAPIKey();
		expect(fetchCalls).toBe(2);
	});
});
