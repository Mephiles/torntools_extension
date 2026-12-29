import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	settings: [
		{
			path: "settings.pages.chat.highlights",
			label: "Highlights",
			description: "Chat messages containing these words or sent by these senders get highlighted.",
			type: "highlights",
		},
	],
};

export default settingsManifest;
