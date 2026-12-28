import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { checkDevice } from "@common/utilities/dom/dom.ts";
import BarLinksFeature from "@features/bar-links/bar-links.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	const { hasSidebar } = await checkDevice();
	if (!hasSidebar) return;

	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_bl", settingsManifest);

	FEATURE_MANAGER.registerFeature(new BarLinksFeature());
})();
