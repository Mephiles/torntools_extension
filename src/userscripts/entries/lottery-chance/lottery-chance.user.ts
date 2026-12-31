import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import LotteryChanceFeature from "@features/lottery-chance/lottery-chance.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_lc", settingsManifest);
	registerXHRInjector();

	FEATURE_MANAGER.registerFeature(new LotteryChanceFeature());
})();
