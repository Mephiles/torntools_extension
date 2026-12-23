import { setupFactionsPage } from "@common/pages/factions-page";
import { FEATURE_MANAGER } from "@common/utilities/context";
import ClickableBalancesFeature from "@features/clickable-balances/clickable-balances";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_cb", settingsManifest);
	registerFetchInjector();
	registerXHRInjector();

	await setupFactionsPage();

	FEATURE_MANAGER.registerFeature(new ClickableBalancesFeature());
})();
