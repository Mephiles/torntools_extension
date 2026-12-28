import { hasAPIData } from "@common/utilities/connections/api.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { loadDatabase, userdata } from "@common/utilities/storage/database.ts";
import type { Database } from "@common/utilities/storage/database.ts";
import { getStorageValues } from "@common/utilities/storage/storage.ts";
import { browser } from "wxt/browser";
import { BACKGROUND_SERVICE } from "@/services/proxy-services.ts";

export const MAX_IMPORT_SIZE = 5 * 1024 * 1024;

export type ExportDatabaseKey = keyof Database;
export type ExportDatabasePayload = Record<string, unknown>;

const LOCAL_EXPORT_KEYS: ExportDatabaseKey[] = ["version", "settings", "filters", "stakeouts", "factionStakeouts", "notes", "quick", "migrations", "localdata"];

export interface ExportData {
	user: false | { id: number; name: string };
	client: {
		version: string;
		space?: number;
	};
	date: string;
	database: ExportDatabasePayload;
	corrupted?: string[];
}

export function isExportData(value: unknown): value is ExportData {
	if (!value || typeof value !== "object") return false;

	const candidate = value as Partial<ExportData>;
	return !!candidate.client && typeof candidate.date === "string" && !!candidate.database && typeof candidate.database === "object";
}

export async function getExportData(includeApi: boolean, isFileExport = false): Promise<ExportData> {
	const exportedKeys = Array.from(LOCAL_EXPORT_KEYS);
	if (includeApi) exportedKeys.unshift("api");

	const { values, unreadable: corrupted } = await getStorageValues(ttStorage, exportedKeys);

	const database: ExportDatabasePayload = {};

	exportedKeys.forEach((key, index) => {
		const value = values[index];

		if (corrupted.includes(key) && isFileExport) {
			database[`${key}-corrupted`] = null;
		} else {
			database[key] = value as any;
		}
	});

	sanitizeExport(database);

	// A corrupt value makes Firefox reject any whole-storage size read, so the size is simply omitted.
	const space = await ttStorage.getSize().catch(() => undefined);

	return {
		user: hasAPIData() ? { id: userdata.profile.id, name: userdata.profile.name } : false,
		client: {
			version: browser.runtime.getManifest().version,
			...(space !== undefined && { space }),
		},
		date: new Date().toString(),
		database,
		...(corrupted.length > 0 && { corrupted }),
	};
}

/**
 * Downloads everything that is still readable, so a destructive repair never throws away data the user could have kept.
 */
export async function downloadExport(includeApi = true): Promise<void> {
	const exportData = await getExportData(includeApi, true);
	const data = JSON.stringify(exportData, null, 4);
	const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));

	const filename = exportData.corrupted?.length ? "torntools-corrupted.json" : "torntools.json";
	elementBuilder({
		type: "a",
		href: url,
		attributes: { download: filename },
	}).click();

	URL.revokeObjectURL(url);
}

function sanitizeExport(database: ExportDatabasePayload) {
	if ("settings" in database) {
		const settings = database.settings as Record<string, any> | undefined;

		delete settings?.logging?.remote;
	}
}

export async function importExportData(data: ExportData) {
	if (!isExportData(data)) {
		throw new Error("Imported data is not a valid TornTools export.");
	}

	await ttStorage.change(data.database);

	const importedApi = "api" in data.database && !!data.database.api;
	if (importedApi) {
		await BACKGROUND_SERVICE.initialize();
	}

	await loadDatabase(true);
}

export function parseImportText(text: string): ExportData {
	if (text.length > MAX_IMPORT_SIZE) {
		throw new Error("Maximum file size exceeded. (5MB)");
	}

	try {
		return JSON.parse(text) as ExportData;
	} catch {
		throw new Error("Couldn't read the imported data.");
	}
}
