import { setupTravelHomePage } from "@common/pages/travel-home-page";
import { FEATURE_MANAGER } from "@common/utilities/context";
import { isAbroad, isFlying } from "@common/utilities/torn";
import TravelCooldownsFeature from "@features/travel-cooldowns/travel-cooldowns";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { apiSelections } from "@userscripts/runtime/script-api-selections";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	if (isFlying() || isAbroad()) return;

	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_tc", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();

	await requiresAPIKey();

	await Promise.all([apiSelections("user", ["bars", "cooldowns", "education", "money"]), apiSelections("torn", ["education"]), setupTravelHomePage()]);

	FEATURE_MANAGER.registerFeature(new TravelCooldownsFeature());
})();
