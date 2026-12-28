import { setupChat } from "@common/pages/global-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import SearchChatFeature from "@features/search-chat/search-chat.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_sc", settingsManifest);

	setupChat();

	FEATURE_MANAGER.registerFeature(new SearchChatFeature());
})();
