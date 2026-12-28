import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import BlackjackStrategyFeature from "@features/blackjack-strategy/blackjack-strategy.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_bs", settingsManifest);
	registerXHRInjector();

	FEATURE_MANAGER.registerFeature(new BlackjackStrategyFeature());
})();
