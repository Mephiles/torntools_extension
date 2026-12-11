import { setupAttackLoaderPage } from "@common/pages/attack-loader-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context";
import PreventJoinAttacksFeature from "@features/prevent-join-attacks/prevent-join-attacks";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_pja", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();

	setupAttackLoaderPage();

	FEATURE_MANAGER.registerFeature(new PreventJoinAttacksFeature());
})();
