import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	settings: [
		{ path: "settings.pages.profile.preventJoinAttacksSkipNpcs", label: "Skip the warning for attackable NPCs" },
		{ path: "settings.pages.profile.preventJoinAttacksSkipRankedWar", label: "Skip the warning for ranked war opponents" },
		{ path: "settings.pages.profile.preventJoinAttacksSkipTerritoryWars", label: "Skip the warning for territory war opponents" },
		{ path: "settings.pages.profile.preventJoinAttacksSkipRaids", label: "Skip the warning for raid opponents" },
	],
	overrides: [{ path: "settings.pages.profile.preventJoinAttacks", value: true }],
};

export default settingsManifest;
