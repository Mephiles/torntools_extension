import { FEATURE_MANAGER } from "@common/utilities/context";
import FactionWarOnlineCountsFeature from "@features/faction-war-online-counts/faction-war-online-counts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_fwoc", settingsManifest);
	registerFetchInjector();

	FEATURE_MANAGER.registerFeature(new FactionWarOnlineCountsFeature());
})();
