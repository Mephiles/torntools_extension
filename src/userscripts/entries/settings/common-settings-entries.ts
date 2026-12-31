import type { SettingsManifestEntry } from "@userscripts/settings/settings-manifest.ts";

export const EXTERNAL_CONNECTION__TORNSTATS: SettingsManifestEntry = {
	path: "settings.external.tornstats",
	label: "TornStats Connection",
	description: "Allow a connection to TornStats. Shared with all userscripts that use this",
};

export const EXTERNAL_CONNECTION__TORNSTATS__API_KEY: SettingsManifestEntry = {
	path: "api.tornstats.key",
	label: "TornStats API key",
	description: "Leave blank to use your Torn API key. Shared with all userscripts that use this.",
};

export const EXTERNAL_CONNECTION__YATA: SettingsManifestEntry = {
	path: "settings.external.yata",
	label: "YATA Connection",
	description: "Allow a connection to YATA. Shared with all userscripts that use this",
};

export const EXTERNAL_CONNECTION__YATA__API_KEY: SettingsManifestEntry = {
	path: "api.yata.key",
	label: "YATA API key",
	description: "Leave blank to use your Torn API key. Shared with all userscripts that use this.",
};

export const FORMATTING__DATE: SettingsManifestEntry = {
	path: "settings.formatting.date",
	label: "Date Format",
	options: [
		{ value: "eu", label: "DD.MM.YYYY" },
		{ value: "us", label: "MM/DD/YYYY" },
		{ value: "iso", label: "YYYY-MM-DD" },
	],
};

export const FORMATTING__TIME: SettingsManifestEntry = {
	path: "settings.formatting.time",
	label: "Time Format",
	options: [
		{ value: "eu", label: "24 hours" },
		{ value: "us", label: "12 hours" },
	],
};

export const FORMATTING__TCT: SettingsManifestEntry = {
	path: "settings.formatting.tct",
	label: "Show times in TCT",
};
