import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import type { CacheValue } from "@common/utilities/storage/cache.ts";
import { api, setStockdata, setTorndata, setUserdata, stockdata, torndata, userdata } from "@common/utilities/storage/database.ts";
import { millisToNewDay } from "@common/utilities/torn.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import type { SectionV2, SectionsV2Map, SelectionV2 } from "tornapi-typescript";

type StoreName = "userdata" | "torndata" | "stockdata";

interface SelectionConfig {
	ttl: number | (() => number);
	store?: StoreName;
	/** Response and store property when it differs from the selection name. */
	key?: string;
	/** Query params this selection consumes; only these are part of its cache key. */
	params?: string[];
}

export const API_SELECTION_CONFIG: Record<string, SelectionConfig> = {
	"user.bars": { ttl: TO_MILLIS.MINUTES, store: "userdata" },
	"user.battlestats": { ttl: TO_MILLIS.DAYS, store: "userdata" },
	"user.calendar": { ttl: TO_MILLIS.DAYS, store: "userdata" },
	"user.cooldowns": { ttl: TO_MILLIS.MINUTES, store: "userdata" },
	"user.education": { ttl: TO_MILLIS.MINUTES, store: "userdata" },
	"user.enlistedcars": { ttl: TO_MILLIS.MINUTES * 5, store: "userdata" },
	"user.faction": { ttl: TO_MILLIS.MINUTES * 30, store: "userdata" },
	"user.merits": { ttl: TO_MILLIS.DAYS, store: "userdata" },
	"user.money": { ttl: TO_MILLIS.MINUTES, store: "userdata" },
	"user.networth": { ttl: TO_MILLIS.MINUTES * 30, store: "userdata" },
	"user.organizedcrime": { ttl: TO_MILLIS.MINUTES * 30, store: "userdata", key: "organizedCrime" },
	"user.perks": { ttl: TO_MILLIS.DAYS, store: "userdata" },
	"user.personalstats": { ttl: TO_MILLIS.HOURS, store: "userdata", params: ["cat"] },
	"user.profile": { ttl: TO_MILLIS.HOURS, store: "userdata" },
	"user.stocks": { ttl: TO_MILLIS.MINUTES * 5, store: "userdata" },
	"user.weaponexp": { ttl: TO_MILLIS.MINUTES * 15, store: "userdata" },
	"user.workstats": { ttl: TO_MILLIS.DAYS, store: "userdata" },
	"faction.basic": { ttl: TO_MILLIS.MINUTES * 30 },
	"faction.wars": { ttl: TO_MILLIS.MINUTES * 30 },
	"torn.bank": { ttl: millisToNewDay },
	"torn.calendar": { ttl: millisToNewDay, store: "torndata" },
	"torn.education": { ttl: TO_MILLIS.DAYS, store: "torndata" },
	"torn.gyms": { ttl: TO_MILLIS.DAYS, store: "torndata" },
	"torn.stats": { ttl: () => millisToNewDay() + TO_MILLIS.HOURS, store: "torndata" }, // We wait an hour longer, since the cron job needs to be finished.
	"torn.stocks": { ttl: TO_MILLIS.MINUTES * 15, store: "stockdata" },
};

export interface ApiSelectionsOptions {
	key?: string;
	id?: string | number;
	params?: Record<string, string | number | boolean>;
	ttl?: number;
	store?: boolean;
	silent?: boolean;
}

type SelectionResponse<S extends SectionV2, P extends SelectionV2<S>> = SectionsV2Map[S]["selections"][P] extends { response: infer R } ? R : never;

type SelectionValues<S extends SectionV2, K extends SelectionV2<S> & string> = {
	[P in K]: SelectionResponse<S, P> extends infer R ? (P extends keyof R ? R[P] : never) : never;
};

const inFlight = new Map<string, Promise<Record<string, unknown>>>();

export async function apiSelections<S extends SectionV2, K extends SelectionV2<S> & string>(
	section: S,
	selections: K[],
	options: ApiSelectionsOptions = {},
): Promise<SelectionValues<S, K>> {
	const uniqueSelections = [...new Set(selections)];
	if (!uniqueSelections.length) return {} as SelectionValues<S, K>;

	const resolved = new Map<K, { cacheKey: string; value?: unknown; stale?: unknown; hasStale: boolean }>();
	const missing: K[] = [];

	for (const selection of uniqueSelections) {
		const cacheKey = selectionCacheKey(section, selection, selectionRequestKey(section, selection, options));
		const cached = getCachedEntry(cacheKey);
		if (cached?.fresh) {
			resolved.set(selection, { cacheKey, value: cached.value, hasStale: false });
		} else {
			resolved.set(selection, { cacheKey, stale: cached?.value, hasStale: cached !== undefined });
			missing.push(selection);
		}
	}

	if (missing.length) {
		const pendingKey = [String(options.ttl ?? ""), ...[...missing].map((selection) => resolved.get(selection)!.cacheKey).sort()].join("|");
		let request = inFlight.get(pendingKey);
		if (!request) {
			const key = options.key ?? api.torn.key ?? undefined;

			request = fetchSelections(section, missing, options, key).finally(() => inFlight.delete(pendingKey));
			inFlight.set(pendingKey, request);
		}

		try {
			const fetched = await request;
			for (const selection of missing) resolved.get(selection)!.value = fetched[selection];
		} catch (error) {
			if (missing.some((selection) => !resolved.get(selection)!.hasStale)) throw error;

			logger.error(`Failed to refresh ${section} selections, using cached data.`, error);
			for (const selection of missing) resolved.get(selection)!.value = resolved.get(selection)!.stale;
		}
	}

	const result = {} as SelectionValues<S, K>;
	for (const selection of uniqueSelections) {
		const value = resolved.get(selection)!.value;
		result[selection] = value as SelectionValues<S, K>[K];

		const config = API_SELECTION_CONFIG[`${section}.${selection}`];
		if (options.store !== false && config?.store) applyStore(config.store, config.key ?? selection, value);
	}

	return result;
}

async function fetchSelections<S extends SectionV2, K extends SelectionV2<S> & string>(
	section: S,
	selections: K[],
	options: ApiSelectionsOptions,
	key: string | undefined,
): Promise<Record<string, unknown>> {
	const cacheEntries = selections.map((selection) => ({
		selection,
		cacheKey: selectionCacheKey(section, selection, selectionRequestKey(section, selection, options)),
		ttl: resolveSelectionTtl(`${section}.${selection}`, API_SELECTION_CONFIG[`${section}.${selection}`], options.ttl),
	}));

	const data = await fetchData<Record<string, unknown>>("tornv2", {
		section,
		selections,
		id: options.id,
		params: options.params,
		key,
		...(options.silent ? { silent: true } : {}),
	});

	const values: Record<string, unknown> = {};
	for (const { selection } of cacheEntries) {
		const property = API_SELECTION_CONFIG[`${section}.${selection}`]?.key ?? selection;
		const value = data?.[property];
		if (value === undefined) throw new Error(`API response for ${section}.${selection} did not include the selection.`);
		values[selection] = value;
	}

	for (const { selection, cacheKey, ttl } of cacheEntries) {
		ttCache.set({ [cacheKey]: values[selection] }, ttl, "api-v2");
	}

	return values;
}

export function resolveSelectionTtl(configKey: string, config: SelectionConfig | undefined, override?: number): number {
	if (override !== undefined) return override;
	if (!config) throw new Error(`No default TTL configured for '${configKey}'; pass an explicit ttl.`);
	return typeof config.ttl === "function" ? config.ttl() : config.ttl;
}

function selectionRequestKey(section: string, selection: string, options: ApiSelectionsOptions): string {
	const allowed = API_SELECTION_CONFIG[`${section}.${selection}`]?.params;
	const params = allowed?.length ? Object.fromEntries(Object.entries(options.params ?? {}).filter(([name]) => allowed.includes(name))) : undefined;

	return canonicalRequestKey(options.id, params);
}

export function canonicalRequestKey(id: string | number | undefined, params: Record<string, unknown> | undefined): string {
	const parts: string[] = [];
	if (id !== undefined) parts.push(`id=${String(id)}`);
	for (const param of Object.keys(params ?? {}).sort()) {
		const value = params![param];
		if (value === undefined || value === null) continue;
		parts.push(`${param}=${String(value)}`);
	}
	return parts.join("&");
}

export function selectionCacheKey(section: string, selection: string, requestKey: string): string {
	return requestKey ? `${section}.${selection}:${requestKey}` : `${section}.${selection}`;
}

function getCachedEntry(cacheKey: string): { value: unknown; fresh: boolean } | undefined {
	const entry = ttCache.cache["api-v2"]?.[cacheKey] as CacheValue | undefined;
	if (!entry || typeof entry !== "object" || !("value" in entry)) return undefined;

	const fresh = "indefinite" in entry || (entry.timeout !== undefined && entry.timeout > Date.now());
	return { value: entry.value, fresh };
}

function applyStore(store: StoreName, selection: string, value: unknown) {
	if (store === "userdata") setUserdata({ ...userdata, [selection]: value });
	else if (store === "torndata") setTorndata({ ...torndata, [selection]: value });
	else setStockdata({ ...stockdata, [selection]: value });
}
