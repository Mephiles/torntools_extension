import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import HideCasinoGamesFeature from "@features/hide-casino-games/hide-casino-games.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_hcg", settingsManifest);

	const feature = new HideCasinoGamesFeature();
	if (!feature.isEnabled() || !feature.precondition()) return;

	FEATURE_MANAGER.registerFeature(feature);
})();
