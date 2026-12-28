import { describe, expect, it, mock } from "bun:test";

const database = {
	settings: { apiUsage: { comment: "" }, formatting: {} },
	api: { torn: { key: "" }, tornstats: { key: "" }, yata: { key: "" }, ffScouter: { key: "" } },
	torndata: {},
	userdata: {},
};
const loadDatabase = mock(async () => {});

mock.module("@common/utilities/storage/database", () => ({ ...database, loadDatabase }));

import { setDataFetcher } from "@common/utilities/context.ts";
import type { FetchOptions } from "./api-fetcher.ts";
import { buildFetchRequest, fetchData, HTTPException } from "./api-fetcher.ts";

const BASE_OPTIONS: FetchOptions = {
	section: "",
	id: undefined,
	selections: [],
	legacySelections: [],
	key: undefined,
	action: undefined,
	method: "GET",
	body: undefined,
	silent: false,
	includeKey: false,
	params: {},
};

describe("api-fetcher", () => {
	describe("HTTPException", () => {
		it("should resolve known HTTP codes", () => {
			expect(new HTTPException(404).message).toBe("Not Found");
			expect(new HTTPException(429).message).toBe("Too Many Requests");
			expect(new HTTPException(200).message).toBe("OK");
		});

		it("should describe unknown codes", () => {
			expect(new HTTPException(999).message).toBe("Unknown code (999)");
		});

		it("should stringify with the code", () => {
			expect(new HTTPException(404).toString()).toBe("HTTP 404: Not Found");
		});
	});

	describe("buildFetchRequest", () => {
		it("should build a tornv2 request with selections and auth header", () => {
			const request = buildFetchRequest("tornv2", {
				...BASE_OPTIONS,
				section: "user",
				selections: ["profile", "bars"],
				legacySelections: ["profile"],
				key: "abc",
			});

			expect(request).toEqual({
				url: "https://api.torn.com/v2/user/?selections=profile%2Cbars%2Cprofile&legacy=profile",
				method: "GET",
				headers: { Authorization: "ApiKey abc", "X-Http-Status-Codes": "true" },
			});
		});

		it("should build a POST request with a JSON body", () => {
			const request = buildFetchRequest("tornv2", {
				...BASE_OPTIONS,
				section: "user",
				selections: ["user", "profile"],
				key: "abc",
				method: "POST",
				body: { a: 1 },
			});

			if (request.method !== "POST") throw new Error("expected POST request");

			expect(request.body).toBe('{"a":1}');
			expect(request.headers["content-type"]).toBe("application/json");
			expect(request.url).toBe("https://api.torn.com/v2/user/?selections=user%2Cprofile&legacy=");
		});

		it("should append custom params", () => {
			const request = buildFetchRequest("tornv2", {
				...BASE_OPTIONS,
				section: "user",
				params: { limit: "100" },
			});

			expect(request.url).toBe("https://api.torn.com/v2/user/?selections=&legacy=&limit=100");
		});

		it("should build a yata request with a trailing slash", () => {
			const request = buildFetchRequest("yata", {
				...BASE_OPTIONS,
				section: "item",
				id: 1,
			});

			expect(request.url).toBe("https://yata.yt/api/v1/item/1/");
			expect(request.headers).toEqual({});
		});

		it("should build a tornstats request with the api key", () => {
			const request = buildFetchRequest("tornstats", {
				...BASE_OPTIONS,
				section: "user",
				id: 5,
				key: "k",
			});

			expect(request.url).toBe("https://www.tornstats.com/api/v2/k/user/5");
		});

		it("should build a torn_direct request on the current torn host", () => {
			const originalWindow = (globalThis as any).window;
			const originalDocument = (globalThis as any).document;
			(globalThis as any).window = { location: { hostname: "test.torn.com", origin: "https://test.torn.com" } };
			(globalThis as any).document = { cookie: "rfc_v=abc" };

			try {
				const request = buildFetchRequest("torn_direct", { ...BASE_OPTIONS, action: "factions.php" });

				expect(request.url).toBe("https://test.torn.com/factions.php?rfcv=abc");
			} finally {
				(globalThis as any).window = originalWindow;
				(globalThis as any).document = originalDocument;
			}
		});

		it("should fall back to www.torn.com for torn_direct on a non-torn host", () => {
			const originalWindow = (globalThis as any).window;
			const originalDocument = (globalThis as any).document;
			(globalThis as any).window = { location: { hostname: "example.com", origin: "https://example.com" } };
			(globalThis as any).document = { cookie: "rfc_v=abc" };

			try {
				const request = buildFetchRequest("torn_direct", { ...BASE_OPTIONS, action: "factions.php" });

				expect(request.url).toBe("https://www.torn.com/factions.php?rfcv=abc");
			} finally {
				(globalThis as any).window = originalWindow;
				(globalThis as any).document = originalDocument;
			}
		});

		it("should build an ffscouter request with the key param", () => {
			const request = buildFetchRequest("ffscouter", {
				...BASE_OPTIONS,
				section: "player",
				key: "fkey",
				includeKey: true,
			});

			expect(request.url).toBe("https://ffscouter.com/api/v1/player?key=fkey");
		});
	});

	describe("fetchData", () => {
		it("should load the database before using the api key", async () => {
			const { tornstats } = database.api;
			delete (database.api as { tornstats?: unknown }).tornstats;

			let requestedUrl = "";
			setDataFetcher({
				fetch: async (url) => {
					requestedUrl = url;
					return { text: "{}", status: 200, ok: true };
				},
			});
			loadDatabase.mockImplementation(async () => {
				database.api.tornstats = { key: "TS_loaded" };
			});

			try {
				await fetchData("tornstats", { section: "battlestats/graph" });

				expect(loadDatabase).toHaveBeenCalled();
				expect(requestedUrl).toBe("https://www.tornstats.com/api/v2/TS_loaded/battlestats/graph");
			} finally {
				database.api.tornstats = tornstats;
			}
		});

		it("should report a maintenance response as maintenance", async () => {
			setDataFetcher({
				fetch: async () => ({ text: "Scheduled Maintenance", status: 403, ok: false }),
			});

			try {
				await fetchData("tornv2", { section: "user", silent: true });
				expect.unreachable("expected fetchData to reject");
			} catch (error) {
				expect(error).toEqual({
					code: 403,
					message: "Torn is currently under maintenance",
					http: true,
					maintenance: true,
				});
			}
		});
	});
});
