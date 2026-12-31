import { capitalizeText } from "@common/utilities/formatting.ts";
import { CASINO_GAMES } from "@common/utilities/torn.ts";
import type { SettingsManifest } from "@userscripts/settings/settings-manifest.ts";

const settingsManifest: SettingsManifest = {
	settings: [
		{
			path: "settings.hideCasinoGames",
			label: "Hidden casino games",
			description: "Casino games to hide from the casino page.",
			type: "checkboxes",
			options: CASINO_GAMES.map((game) => ({ value: game, label: capitalizeText(game) })),
		},
	],
};

export default settingsManifest;
