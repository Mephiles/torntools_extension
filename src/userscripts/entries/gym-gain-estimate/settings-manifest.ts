import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	overrides: [
		{ path: "settings.apiUsage.user.perks", value: true },
		{ path: "settings.pages.gym.gainEstimate", value: true },
	],
};

export default settingsManifest;
