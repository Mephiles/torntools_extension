import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import ChatFontSizeFeature from "@features/chat-font-size/chat-font-size.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_cfs", settingsManifest);

	const feature = new ChatFontSizeFeature();
	if (!feature.isEnabled()) return;

	FEATURE_MANAGER.registerFeature(feature);
})();
