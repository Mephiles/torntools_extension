import { api, companydata, factiondata, userdata } from "@common/utilities/storage/database.ts";
import type { ApiError } from "tornapi-typescript";

export const FACTION_ACCESS = {
	none: "none",
	basic: "basic",
	full_access: "full_access",
} as const;

export const COMPANY_ACCESS = {
	none: "none",
	basic: "basic",
	director: "director",
} as const;

const TEMPORARY_TORN_API_ERROR_CODES = [
	5, // Too many requests
	9, // API disabled
	15, // Temporary error
	17, // Backend error occurred, please try again
	24, // Closed temporarily
];

const EXPECTED_TORN_API_ERROR_CODES = [
	...TEMPORARY_TORN_API_ERROR_CODES,
	8, // IP block
	10, // Key owner is in federal jail
	13, // The key is temporarily disabled due to owner inactivity
	14, // Daily read limit reached
	16, // Access level of this key is not high enough
	18, // API key has been paused by the owner
	31, // Cron failed, no city stats for this date => Cron job went outside the expected window, no big deal
];

export function isTemporaryTornApiError(code: number | null | undefined): boolean {
	return typeof code === "number" && TEMPORARY_TORN_API_ERROR_CODES.includes(code);
}

export function isExpectedTornApiError(code: number | null | undefined): boolean {
	return typeof code === "number" && EXPECTED_TORN_API_ERROR_CODES.includes(code);
}

export function hasAPIData(): boolean {
	const hasKey = !!api?.torn?.key;
	const hasError = !!api?.torn?.error && !isTemporaryTornApiError(api.torn.errorCode) && api.torn.error !== "Network issues";
	const hasUserdata = !!(userdata && Object.keys(userdata).length);

	return hasKey && !hasError && hasUserdata;
}

export function hasFactionAPIAccess(): boolean {
	if (!hasAPIData()) return false;

	return !!userdata.faction && factiondata?.access === FACTION_ACCESS.full_access;
}

export function hasCompanyAPIAccess(): boolean {
	if (!hasAPIData()) return false;

	return !!userdata.job && userdata.job.type === "company" && companydata?.access === COMPANY_ACCESS.director;
}

export function hasOC2Data(): boolean {
	if (!hasAPIData() || !("organizedCrime" in userdata)) return false;

	return userdata.organizedCrime === null || !("error" in userdata.organizedCrime);
}

export function hasOC1Data(): boolean {
	if (!hasAPIData() || !("organizedCrime" in userdata)) return false;

	// 27: "Must be migrated to organized crimes 2.0"
	return userdata.organizedCrime !== null && "code" in userdata.organizedCrime && userdata.organizedCrime.code === 27;
}

export function isTornApiError(response: any): response is ApiError {
	return !!response && typeof response === "object" && "error" in response && "code" in response;
}
