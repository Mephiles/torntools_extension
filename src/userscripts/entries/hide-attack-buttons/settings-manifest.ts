import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	settings: [
		{
			path: "settings.pages.attack.hideAttackButtons",
			label: "Hidden attack options",
			description: "Attack buttons to hide on the attack page.",
			type: "checkboxes",
			options: [
				{ value: "leave", label: "Leave" },
				{ value: "mug", label: "Mug" },
				{ value: "hospitalize", label: "Hospitalize" },
			],
		},
	],
};

export default settingsManifest;
