import {
	EXTERNAL_CONNECTION__TORNSTATS,
	EXTERNAL_CONNECTION__TORNSTATS__API_KEY,
	EXTERNAL_CONNECTION__YATA,
	EXTERNAL_CONNECTION__YATA__API_KEY,
} from "@userscripts/entries/settings/common-settings-entries.ts";
import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	settings: [
		{ path: "settings.pages.profile.boxFetch", label: "Automatically fetch data from the API for the personal stats in the profile box" },
		{
			path: "settings.pages.profile.boxSpy",
			label: "Show known spy results",
			description: "Show spy results from TornStats or YATA on the profile you are viewing. Requires one of those connections.",
		},
		EXTERNAL_CONNECTION__TORNSTATS,
		EXTERNAL_CONNECTION__TORNSTATS__API_KEY,
		EXTERNAL_CONNECTION__YATA,
		EXTERNAL_CONNECTION__YATA__API_KEY,
	],
	overrides: [
		{ path: "settings.pages.profile.box", value: true },
		{ path: "settings.pages.profile.boxStats", value: true },
		{ path: "settings.pages.profile.boxStakeout", value: false },
		{ path: "settings.pages.profile.boxAttackHistory", value: false },
		{ path: "settings.pages.global.keepAttackHistory", value: false },
		{ path: "settings.apiUsage.user.crimes", value: true },
		{ path: "settings.apiUsage.user.personalstats", value: true },
	],
};

export default settingsManifest;
