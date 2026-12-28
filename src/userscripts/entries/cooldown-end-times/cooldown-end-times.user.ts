import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { isPageWithSidebar } from "@common/utilities/torn.ts";
import CooldownEndTimesFeature from "@features/cooldown-end-times/cooldown-end-times.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_cet", settingsManifest);

	if (!isPageWithSidebar()) return;

	FEATURE_MANAGER.registerFeature(new CooldownEndTimesFeature());
})();
