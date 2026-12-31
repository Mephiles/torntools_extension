import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	settings: [
		{
			path: "settings.alliedFactions",
			label: "Allied factions",
			description: "Faction names or IDs that show the ally warning on profiles.",
			type: "list",
		},
	],
	overrides: [{ path: "settings.pages.profile.showAllyWarning", value: true }],
};

export default settingsManifest;
