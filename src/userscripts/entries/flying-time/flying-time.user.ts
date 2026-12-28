import { setupTravelHomePage } from "@common/pages/travel-home-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { isAbroad, isFlying } from "@common/utilities/torn.ts";
import FlyingTimeFeature from "@features/flying-time/flying-time.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ft", settingsManifest);

	if (isFlying() || isAbroad()) return;

	await setupTravelHomePage();

	FEATURE_MANAGER.registerFeature(new FlyingTimeFeature());
})();
