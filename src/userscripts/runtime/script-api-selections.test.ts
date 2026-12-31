import { beforeEach, describe, expect, it, mock } from "bun:test";

const cache: Record<string, Record<string, { value: unknown; timeout?: number; indefinite?: boolean }>> = {};

const stores = {
	userdata: {} as Record<string, any>,
	torndata: {} as Record<string, any>,
	stockdata: {} as Record<string, any>,
};

function replace(target: Record<string, any>, value: Record<string, any>) {
	for (const key of Object.keys(target)) delete target[key];
	Object.assign(target, value);
}

mock.module("@common/utilities/storage/database", () => ({
	api: { torn: { key: "default-key" } },
	userdata: stores.userdata,
	torndata: stores.torndata,
	stockdata: stores.stockdata,
	setUserdata: (value: Record<string, any>) => replace(stores.userdata, value),
	setTorndata: (value: Record<string, any>) => replace(stores.torndata, value),
	setStockdata: (value: Record<string, any>) => replace(stores.stockdata, value),
}));

mock.module("@common/utilities/storage/cache", () => ({
	ttCache: {
		cache,
		set(object: Record<string, unknown>, ttl: number, section: string) {
			cache[section] ??= {};
			for (const [key, value] of Object.entries(object)) cache[section][key] = { value, timeout: Date.now() + ttl };
		},
	},
}));

mock.module("@common/utilities/logging/logger", () => ({ logger: { error: () => {} } }));

mock.module("@common/utilities/torn", () => ({ millisToNewDay: () => 60_000 }));

let fetchCalls: Array<{ location: string; options: Record<string, any> }> = [];
let fetchImpl: (options: Record<string, any>) => Promise<Record<string, unknown>> = async () => ({});

mock.module("@common/utilities/connections/api-fetcher", () => ({
	fetchData: async (location: string, options: Record<string, any>) => {
		fetchCalls.push({ location, options });
		return await fetchImpl(options);
	},
}));

const { apiSelections, canonicalRequestKey } = await import("./script-api-selections.ts");

const PERKS: any = { perks: { faction: ["faction perk"] } };
const MERITS: any = { merits: { points: 3 } };
const PERSONALSTATS_ALL: any = { personalstats: { drugs: { used: 1 }, other: 2 } };
const PERSONALSTATS_DRUGS: any = { personalstats: { drugs: { used: 9 } } };

function defaultResponse(options: Record<string, any>) {
	const responses: Record<string, unknown> = {
		perks: PERKS.perks,
		merits: MERITS.merits,
		personalstats: PERSONALSTATS_ALL.personalstats,
		gyms: [{ id: 1 }],
		stocks: [{ id: 2 }],
		workstats: { total: 1 },
	};
	return Object.fromEntries(options.selections.map((selection: string) => [selection, responses[selection]]));
}

beforeEach(() => {
	for (const section of Object.keys(cache)) delete cache[section];
	replace(stores.userdata, {});
	replace(stores.torndata, {});
	replace(stores.stockdata, {});
	fetchCalls = [];
	fetchImpl = async (options) => defaultResponse(options);
});

describe("apiSelections", () => {
	it("fetches missing selections in one request, caches each individually and updates the store", async () => {
		const result = await apiSelections("user", ["perks", "merits"]);

		expect(result).toEqual({ perks: PERKS.perks, merits: MERITS.merits });
		expect(fetchCalls).toHaveLength(1);
		expect(fetchCalls[0].options).toMatchObject({ section: "user", selections: ["perks", "merits"], key: "default-key" });
		expect(fetchCalls[0].options).not.toHaveProperty("includeKey");
		expect(Object.keys(cache["api-v2"] ?? {})).toHaveLength(2);
		expect(stores.userdata).toEqual({ perks: PERKS.perks, merits: MERITS.merits });
	});

	it("serves fresh cached selections and only fetches stale or missing ones", async () => {
		await apiSelections("user", ["perks", "merits"]);
		fetchCalls = [];

		for (const entry of Object.values(cache["api-v2"])) entry.timeout = Date.now() - 1;
		const meritsKey = Object.keys(cache["api-v2"]).find((key) => key.includes("user.merits"))!;
		cache["api-v2"][meritsKey].timeout = Date.now() + 60_000;

		const result = await apiSelections("user", ["perks", "merits"]);

		expect(fetchCalls).toHaveLength(1);
		expect(fetchCalls[0].options.selections).toEqual(["perks"]);
		expect(result).toEqual({ perks: PERKS.perks, merits: MERITS.merits });
	});

	it("keys parameters canonically and keeps param variants apart", async () => {
		expect(canonicalRequestKey(5, { b: 2, a: 1 })).toBe("id=5&a=1&b=2");

		const first = await apiSelections("user", ["personalstats"], { params: { cat: "all" } });
		const same = await apiSelections("user", ["personalstats"], { params: { cat: "all" } });

		expect(first).toEqual(same);
		expect(fetchCalls).toHaveLength(1);
		expect(Object.keys(cache["api-v2"])).toEqual(["user.personalstats:cat=all"]);

		const drugs = await apiSelections("user", ["personalstats"], { params: { cat: "drugs" } });

		expect(fetchCalls).toHaveLength(2);
		expect(drugs.personalstats).toEqual(PERSONALSTATS_ALL.personalstats);
		expect(Object.keys(cache["api-v2"])).toHaveLength(2);
	});

	it("only includes params a selection consumes in its cache key", async () => {
		await apiSelections("user", ["workstats", "personalstats"], { params: { cat: "all" } });

		expect(Object.keys(cache["api-v2"]).sort()).toEqual(["user.personalstats:cat=all", "user.workstats"]);
		expect(fetchCalls).toHaveLength(1);

		await apiSelections("user", ["workstats"]);
		expect(fetchCalls).toHaveLength(1);
	});

	it("updates the matching store unless store is disabled", async () => {
		await apiSelections("user", ["personalstats"], { params: { cat: "all" } });
		expect(stores.userdata.personalstats).toEqual(PERSONALSTATS_ALL.personalstats);

		fetchImpl = async () => PERSONALSTATS_DRUGS;
		await apiSelections("user", ["personalstats"], { params: { cat: "drugs" }, store: false });

		expect(stores.userdata.personalstats).toEqual(PERSONALSTATS_ALL.personalstats);
	});

	it("updates torndata and stockdata based on their selection configs", async () => {
		await apiSelections("torn", ["gyms", "stocks"]);

		expect(stores.torndata.gyms).toEqual([{ id: 1 }]);
		expect(stores.stockdata.stocks).toEqual([{ id: 2 }]);
	});

	it("falls back to stale cached values when a refresh fails", async () => {
		await apiSelections("user", ["perks"]);
		for (const entry of Object.values(cache["api-v2"])) entry.timeout = Date.now() - 1;
		fetchImpl = async () => {
			throw new Error("boom");
		};

		const result = await apiSelections("user", ["perks"]);

		expect(result).toEqual({ perks: PERKS.perks });
		expect(stores.userdata.perks).toEqual(PERKS.perks);
	});

	it("rejects the whole call when a selection has no cached value to fall back to", async () => {
		await apiSelections("user", ["merits"]);
		replace(stores.userdata, {});
		fetchImpl = async () => {
			throw new Error("boom");
		};

		await expect(apiSelections("user", ["perks", "merits"])).rejects.toThrow("boom");
		expect(stores.userdata).toEqual({});
	});

	it("requires an explicit ttl for selections without a default and does not fetch without one", async () => {
		await expect(apiSelections("user", ["basic"] as any)).rejects.toThrow("No default TTL configured");
		expect(fetchCalls).toHaveLength(0);

		fetchImpl = async () => ({ basic: { id: 1 } });
		await apiSelections("user", ["basic"] as any, { ttl: 5_000 });

		expect(fetchCalls).toHaveLength(1);
		expect(Object.keys(cache["api-v2"])).toHaveLength(1);
	});

	it("uses the configured response and store key when it differs from the selection name", async () => {
		fetchImpl = async () => ({ organizedCrime: { id: 7 } });

		const result = await apiSelections("user", ["organizedcrime"] as any);

		expect((result as Record<string, unknown>).organizedcrime).toEqual({ id: 7 });
		expect(stores.userdata.organizedCrime).toEqual({ id: 7 });
		expect(stores.userdata).not.toHaveProperty("organizedcrime");
	});

	it("shares cached selections regardless of the API key", async () => {
		await apiSelections("torn", ["gyms"], { key: "key-a" });
		await apiSelections("torn", ["gyms"], { key: "key-b" });
		expect(fetchCalls).toHaveLength(1);

		await apiSelections("user", ["perks"], { key: "key-a" });
		await apiSelections("user", ["perks"], { key: "key-b" });
		expect(fetchCalls).toHaveLength(2);

		await apiSelections("user", ["perks"], { key: "key-a" });
		expect(fetchCalls).toHaveLength(2);
	});

	it("dedupes concurrent identical requests within the script", async () => {
		let resolveFetch!: (value: Record<string, unknown>) => void;
		fetchImpl = () =>
			new Promise((resolve) => {
				resolveFetch = resolve;
			});

		const first = apiSelections("user", ["perks"]);
		const second = apiSelections("user", ["perks"]);
		for (let i = 0; i < 20 && fetchCalls.length === 0; i++) await new Promise((resolve) => setTimeout(resolve, 0));
		expect(fetchCalls).toHaveLength(1);

		resolveFetch({ perks: PERKS.perks });
		expect(await first).toEqual({ perks: PERKS.perks });
		expect(await second).toEqual({ perks: PERKS.perks });
	});
});
