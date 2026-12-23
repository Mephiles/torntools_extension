import { setupItemPage } from "@common/pages/item-page";
import { FEATURE_MANAGER } from "@common/utilities/context";
import BookEffectFeature from "@features/book-effect/book-effect";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_be", settingsManifest);
	registerNetworkUserscriptContext();
	registerXHRInjector();
	await ScriptItemResolver.loadItems();

	setupItemPage();

	FEATURE_MANAGER.registerFeature(new BookEffectFeature());
})();
