import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	overrides: [{ path: "settings.pages.gym.specialist", value: true }],
	settings: [
		{
			path: "settings.pages.gym.specialistDisableTrain",
			label: "Disable training stats that would break specialist gym requirements",
		},
	],
};

export default settingsManifest;
