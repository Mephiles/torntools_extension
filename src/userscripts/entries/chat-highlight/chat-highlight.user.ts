import { setupChat } from "@common/pages/global-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { fallbackUserInformationAvailable } from "@common/utilities/dom/requires.ts";
import ChatHighlightFeature from "@features/chat-highlight/chat-highlight.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ch2", settingsManifest);

	const hasUserDetails = await fallbackUserInformationAvailable();
	if (!hasUserDetails) return;

	const feature = new ChatHighlightFeature();
	if (!feature.isEnabled()) return;

	setupChat();

	FEATURE_MANAGER.registerFeature(feature);
})();
