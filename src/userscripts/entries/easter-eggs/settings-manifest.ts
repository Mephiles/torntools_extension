import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	settings: [
		{
			path: "settings.pages.competitions.easterEggsAlert",
			label: "Highlight Easter Eggs alert",
			description: "Show a browser alert when an easter egg is detected.",
		},
	],
	overrides: [{ path: "settings.pages.competitions.easterEggs", value: true }],
};

export default settingsManifest;
