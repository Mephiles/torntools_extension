import type { DatabaseKey } from "@common/utilities/storage/database.ts";
import type { StorageProblem } from "@common/utilities/storage/recovery.ts";
import { toast } from "svelte-sonner";
import { BACKGROUND_SERVICE } from "@/services/proxy-services.ts";
import { downloadExport } from "../export/export-data.ts";

export interface StorageRecoveryState {
	repaired: StorageProblem[];
	remaining: StorageProblem[];
}

const LABELS: Partial<Record<DatabaseKey, string>> = {
	api: "API keys",
	attackHistory: "Attack history",
	cache: "Cache",
	companydata: "Companydata",
	factiondata: "Factiondata",
	filters: "Filters",
	localdata: "Local data",
	migrations: "Migration history",
	notes: "Notes",
	notificationHistory: "Notification history",
	quick: "Quick items",
	settings: "Settings",
	stakeouts: "Stakeouts",
	factionStakeouts: "Faction stakeouts",
	stockdata: "Stockdata",
	torndata: "Torndata",
	userdata: "Userdata",
	version: "Version",
};

export function getStorageLabel(key: DatabaseKey): string {
	return LABELS[key] ?? key;
}

/**
 * Re-reads the storage. Everything that can be repaired without losing user data is repaired in the process (see ADR-0003).
 */
export async function checkStorage(): Promise<StorageRecoveryState> {
	return await BACKGROUND_SERVICE.checkStorage();
}

/** Downloads a copy of everything still readable, then drops the section the user agreed to lose. */
export async function discardStorageKey(key: DatabaseKey): Promise<void> {
	await downloadExport(true);

	const result = await BACKGROUND_SERVICE.discardStorageSection(key);
	if (!result.success) throw new Error("message" in result ? result.message : "Couldn't discard the section.");
}

/** Last resort: clears everything except the API key and the install id. */
export async function resetStorage(): Promise<void> {
	await downloadExport(true);

	const result = await BACKGROUND_SERVICE.resetStorage();
	if (!result.success) throw new Error("message" in result ? result.message : "Couldn't reset the storage.");
}

export function reportStorageRecoveryFailure(error: unknown) {
	toast.error(error instanceof Error ? error.message : "Couldn't repair the storage.");
}
