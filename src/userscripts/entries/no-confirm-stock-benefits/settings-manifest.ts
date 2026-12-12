import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	overrides: [{ path: "settings.scripts.noConfirm.stockDividend", value: true }],
};

export default settingsManifest;
