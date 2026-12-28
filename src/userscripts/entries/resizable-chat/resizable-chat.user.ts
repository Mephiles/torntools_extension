import { setupChat } from "@common/pages/global-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import ResizableChatFeature from "@features/resizable-chat/resizable-chat.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_rc", settingsManifest);

	setupChat();

	FEATURE_MANAGER.registerFeature(new ResizableChatFeature());
})();
