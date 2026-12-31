import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	overrides: [
		{ path: "settings.pages.bank.investmentDueTime", value: true },
		{ path: "settings.apiUsage.user.money", value: true },
	],
};

export default settingsManifest;
