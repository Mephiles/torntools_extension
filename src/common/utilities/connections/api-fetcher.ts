import { DATA_FETCHER, OFFLOAD_SERVICE, RUNTIME_INFORMATION, ttStorage } from "@common/utilities/context.ts";
import type { FetchResponse } from "@common/utilities/context.ts";
import { getBadgeText, setBadge } from "@common/utilities/extension.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { api, loadDatabase, settings } from "@common/utilities/storage/database.ts";
import { getRFC, isTornHostname } from "@common/utilities/torn.ts";
import { SCRIPT_TYPE, TO_MILLIS } from "@common/utilities/utilities.ts";

export const CUSTOM_API_ERROR = {
	NO_NETWORK: "tt-no_network",
	NO_PERMISSION: "tt-no_permission",
	CANCELLED: "tt-cancelled",
} as const;

export const FETCH_PLATFORMS = {
	tornv2: "https://api.torn.com/v2/",
	torn_direct: "https://www.torn.com/",
	yata: "https://yata.yt/",
	tornstats: "https://www.tornstats.com/",
	torntools: "https://torntools.gregork.com/",
	nukefamily: "https://nuke.family/",
	uhc: "https://tornuhc.eu/",
	stig: "https://api.no1irishstig.co.uk/",
	prometheus: "https://prombot.co.uk:8443/",
	lzpt: "https://api.lzpt.io/",
	wtf: "https://what-the-f.de/",
	tornw3b: "https://weav3r.dev/",
	ffscouter: "https://ffscouter.com/",
	laekna: "https://moonvault.tail3a72e2.ts.net/",
	tornintel: "https://torn-intel.com/",
	playground_torntools: "https://torntools.tornplayground.eu/",
	tornprobability: "https://tornprobability.com:3000/",
} as const;

export type FetchLocation = keyof typeof FETCH_PLATFORMS;

export function getPermissionOrigin(location: FetchLocation): string {
	if (location === "prometheus") {
		// Because of backwards-compatibility reasons, we keep the port on the prombot domain.
		// Due to CORS being disabled there, it works even on Firefox.
		return FETCH_PLATFORMS[location];
	}

	return FETCH_PLATFORMS[location].replace(/:\d+\//, "/");
}

type FetchMethod = "GET" | "POST";

export interface FetchOptions {
	section: string;
	id: undefined | string | number;
	selections: string[];
	legacySelections: string[];
	key: undefined | string;
	action: undefined | string;
	method: FetchMethod;
	body: any;
	silent: boolean;
	includeKey: boolean;
	params: { [key: string]: any };
}

const CSP_ALLOWED_PLATFORMS: FetchLocation[] = ["torn_direct", "tornv2"];
const TORN_API_PLATFORMS: FetchLocation[] = ["tornv2"];
const TEXT_RESPONSE_PLATFORMS: FetchLocation[] = ["torn_direct", "laekna"];

export async function fetchData<R = any>(location: FetchLocation, partialOptions: Partial<FetchOptions> = {}): Promise<R> {
	const options = mergeOptions(partialOptions);

	if (SCRIPT_TYPE !== "BACKGROUND" && !RUNTIME_INFORMATION.isUserscript() && !CSP_ALLOWED_PLATFORMS.includes(location)) {
		return OFFLOAD_SERVICE.fetchRelay(location, options);
	}

	// The background may receive a relay before its own startup load finished, and the URL needs the stored API keys.
	if (SCRIPT_TYPE === "BACKGROUND") await loadDatabase();

	const request = buildFetchRequest(location, options);

	let result: ParsedResult;
	try {
		const response = await DATA_FETCHER.fetch(request.url, {
			method: request.method,
			...(request.method === "POST" ? { body: request.body } : {}),
			headers: request.headers,
			timeout: decideTimeoutTimer(location),
		});

		result = parseFetchResponse(response, location);
	} catch (error) {
		return await handleError(location, options, null, error);
	}

	if (!result.success) {
		return await handleError(location, options, result.status, result);
	} else if (isApiErrorResponse(result.data)) {
		return await handleError(location, options, result.status, result.data);
	}

	await handleTornApiState(location, options, result.status);
	return result.data;
}

export function mergeOptions(partial: Partial<FetchOptions>): FetchOptions {
	return {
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
		...partial,
	};
}

function decideTimeoutTimer(location: FetchLocation): number {
	switch (location) {
		case "yata":
			return 30 * TO_MILLIS.SECONDS;
		default:
			return 10 * TO_MILLIS.SECONDS;
	}
}

export type FetchRequest = {
	url: string;
	headers: Record<string, string>;
} & ({ method: "GET" } | { method: "POST"; body: any });

export function buildFetchRequest(location: FetchLocation, options: FetchOptions): FetchRequest {
	const url = buildUrl(location, options);
	const headers: Record<string, string> = buildHeaders(location, options);

	if (options.method === "POST") return { url, method: options.method, body: buildBody(options), headers };
	else return { url, method: options.method, headers };
}

function buildUrl(location: FetchLocation, options: FetchOptions): string {
	let basePath: string = FETCH_PLATFORMS[location];
	let path: string | undefined, pathSections: (string | number)[];
	let key: string | undefined | null;

	const params = new URLSearchParams();
	switch (location) {
		case "tornv2":
			path = `${options.section}/${options.id || ""}`;

			params.append("selections", [...options.selections, ...options.legacySelections].join(","));
			params.append("legacy", options.legacySelections.join(","));
			if (settings.apiUsage.comment) {
				params.append("comment", settings.apiUsage.comment);
			}

			break;
		case "torn_direct":
			if (isTornHostname(window.location.hostname)) basePath = `${window.location.origin}/`;
			path = options.action;

			params.set("rfcv", getRFC());
			break;
		case "tornstats":
			pathSections = ["api", "v2", options.key || api.tornstats.key || api.torn.key || ""];
			if (options.section) pathSections.push(options.section);
			if (options.id) pathSections.push(options.id);

			path = pathSections.join("/");
			break;
		case "yata":
			pathSections = ["api", "v1", options.section];
			if (options.id) pathSections.push(options.id, "");
			if (options.includeKey) key = api.yata.key;

			path = pathSections.join("/");
			break;
		case "prometheus":
			path = ["api", options.section].join("/");
			break;
		case "tornw3b":
			path = ["api", options.section].join("/");
			break;
		case "ffscouter":
			path = ["api", "v1", options.section].join("/");
			key = api.ffScouter.key;
			break;
		case "tornintel":
			path = ["api", options.section].join("/");
			break;
		case "playground_torntools":
			path = ["api", options.section].join("/");
			break;
		case "tornprobability":
			path = ["api", options.section].join("/");
			break;
		default:
			path = options.section;
			break;
	}

	if (options.includeKey && location !== "tornw3b" && location !== "tornv2") {
		params.append("key", options.key || key || api.torn.key || "");
	}

	if (options.params) {
		for (const [key, value] of Object.entries(options.params)) {
			params.append(key, value.toString());
		}
	}

	return `${basePath}${path}${params.toString() ? `?${params}` : ""}`;
}

function buildHeaders(location: FetchLocation, options: FetchOptions): Record<string, string> {
	const headers: Record<string, string> = {};

	if (location === "tornv2") {
		headers["Authorization"] = `ApiKey ${options.key || api.torn.key}`;
		headers["X-Http-Status-Codes"] = "true";
	}

	if (location === "tornw3b" && options.includeKey) {
		headers["X-API-Key"] = options.key || api.tornw3b.key || api.torn.key || "";
	}

	if (options.method === "POST") {
		if (!(options.body instanceof URLSearchParams)) {
			headers["content-type"] = "application/json";
		}

		if (location === "torn_direct") {
			headers["x-requested-with"] = "XMLHttpRequest";
		}
	}

	return headers;
}

function buildBody(options: FetchOptions) {
	if (options.method !== "POST") return null;

	return options.body instanceof URLSearchParams ? options.body : JSON.stringify(options.body);
}

type ParsedResult = { data?: any; status: number } & ({ success: true } | { success: false; error: any });

function parseFetchResponse(response: FetchResponse, location: FetchLocation): ParsedResult {
	try {
		return { data: JSON.parse(response.text), success: true, status: response.status };
	} catch {
		if (TEXT_RESPONSE_PLATFORMS.includes(location)) {
			return { data: response.text, success: true, status: response.status };
		}

		if (response.ok) return { success: true, status: response.status };
		return { data: response.text, success: false, error: new HTTPException(response.status), status: response.status };
	}
}

async function handleError(location: FetchLocation, options: FetchOptions, statusCode: number | null, result: any): Promise<never> {
	if (result instanceof DOMException) {
		return handleTimeoutError(location, options);
	}

	if (result instanceof TypeError) {
		return handleNetworkError(location, options, statusCode, result.message);
	}

	return handleApiError(location, options, statusCode, result);
}

async function handleTimeoutError(location: FetchLocation, options: FetchOptions): Promise<never> {
	const error = "Request cancelled because it took too long.";

	await handleTornApiState(location, options, null, error);

	throw { error, isLocal: false, code: CUSTOM_API_ERROR.CANCELLED };
}

async function handleTornApiState(location: FetchLocation, options: FetchOptions, statusCode: number | null, error?: string, errorCode: number | null = null) {
	if (!TORN_API_PLATFORMS.includes(location) || options.silent || SCRIPT_TYPE !== "BACKGROUND") return;

	if (error) {
		await ttStorage.change({ api: { torn: { error, errorCode, statusCode } } });
		await setBadge("error");
	} else {
		await getBadgeText()
			.then((value) => {
				if (value === "error") return setBadge("default");
			})
			.catch(() => logger.error("Couldn't get the badge text."));

		await ttStorage.change({ api: { torn: { error: "", errorCode: null, statusCode } } });
	}
}

async function handleNetworkError(location: FetchLocation, options: FetchOptions, statusCode: number | null, message: string): Promise<never> {
	let error = message;
	let isLocal = false;
	let code: string | undefined;

	if (error === "Failed to fetch") {
		isLocal = true;
		if (!RUNTIME_INFORMATION.isUserscript() && SCRIPT_TYPE === "BACKGROUND" && !(await hasOrigins(location))) {
			error = "Permission issues";
			code = CUSTOM_API_ERROR.NO_PERMISSION;
		} else {
			error = "Network issues";
			code = CUSTOM_API_ERROR.NO_NETWORK;
		}
	}

	await handleTornApiState(location, options, statusCode, error);

	throw { error, isLocal, code };
}

async function hasOrigins(...locations: FetchLocation[]): Promise<boolean> {
	return browser.permissions.contains({ origins: locations.map(getPermissionOrigin) });
}

async function handleApiError(location: FetchLocation, options: FetchOptions, statusCode: number | null, result: any): Promise<never> {
	if (TORN_API_PLATFORMS.includes(location)) {
		if (result.error instanceof HTTPException) {
			const error = result.error as HTTPException;

			if (result.data?.includes("Scheduled Maintenance")) {
				const message = "Torn is currently under maintenance";

				await handleTornApiState(location, options, statusCode, message, error.code);

				throw { code: error.code, message, http: true, maintenance: true };
			}

			await handleTornApiState(location, options, statusCode, error.toString(), error.code);

			throw error;
		}

		await handleTornApiState(location, options, statusCode, result.error.error, result.error.code);

		throw result.error;
	}

	throw { error: result.error };
}

function isApiErrorResponse(data: any): data is { error: any } {
	return !!data && typeof data === "object" && "error" in data;
}

export class HTTPException {
	readonly code: number;

	constructor(code: number) {
		this.code = code;
	}

	get message() {
		return this.code in HTTPException.codes ? HTTPException.codes[this.code] : `Unknown code (${this.code})`;
	}

	toString() {
		return `HTTP ${this.code}: ${this.message}`;
	}

	static get codes(): { [code: number]: string } {
		return {
			200: "OK",
			201: "Created",
			202: "Accepted",
			203: "Non-Authoritative Information",
			204: "No Content",
			205: "Reset Content",
			206: "Partial Content",
			300: "Multiple Choices",
			301: "Moved Permanently",
			302: "Found",
			303: "See Other",
			304: "Not Modified",
			305: "Use Proxy",
			306: "Unused",
			307: "Temporary Redirect",
			400: "Bad Request",
			401: "Unauthorized",
			402: "Payment Required",
			403: "Forbidden",
			404: "Not Found",
			405: "Method Not Allowed",
			406: "Not Acceptable",
			407: "Proxy Authentication Required",
			408: "Request Timeout",
			409: "Conflict",
			410: "Gone",
			411: "Length Required",
			412: "Precondition Required",
			413: "Request Entry Too Large",
			414: "Request-URI Too Long",
			415: "Unsupported Media Type",
			416: "Requested Range Not Satisfiable",
			417: "Expectation Failed",
			418: "I'm a teapot",
			429: "Too Many Requests",
			500: "Internal Server Error",
			501: "Not Implemented",
			502: "Bad Gateway",
			503: "Service Unavailable",
			504: "Gateway Timeout",
			505: "HTTP Version Not Supported",
		};
	}
}
