import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	overrides: [
		{ path: "settings.pages.faction.memberInfo", value: true },
		{ path: "settings.scripts.lastAction.factionMember", value: false },
	],
};

export default settingsManifest;
