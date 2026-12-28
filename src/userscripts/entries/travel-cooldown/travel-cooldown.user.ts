import { setupTravelHomePage } from "@common/pages/travel-home-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { isAbroad, isFlying } from "@common/utilities/torn.ts";
import TravelCooldownsFeature from "@features/travel-cooldowns/travel-cooldowns.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	if (isFlying() || isAbroad()) return;

	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_tc", settingsManifest);
	registerNetworkUserscriptContext();

	await requiresAPIKey();

	await Promise.all([apiSelections("user", ["bars", "cooldowns", "education", "money"]), apiSelections("torn", ["education"]), setupTravelHomePage()]);

	FEATURE_MANAGER.registerFeature(new TravelCooldownsFeature());
})();
