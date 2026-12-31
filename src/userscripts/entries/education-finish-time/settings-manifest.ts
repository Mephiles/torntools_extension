import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	overrides: [
		{ path: "settings.pages.education.finishTime", value: true },
		{ path: "settings.apiUsage.user.education", value: true },
	],
};

export default settingsManifest;
