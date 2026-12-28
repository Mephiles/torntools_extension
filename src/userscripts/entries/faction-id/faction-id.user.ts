import { setupFactionsPage } from "@common/pages/factions-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import FactionIDFeature from "@features/faction-id/faction-id.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_fi", settingsManifest);
	registerFetchInjector();
	registerXHRInjector();

	await setupFactionsPage();

	FEATURE_MANAGER.registerFeature(new FactionIDFeature());
})();
