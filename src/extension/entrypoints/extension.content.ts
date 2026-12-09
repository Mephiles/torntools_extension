import { FEATURE_MANAGER } from "@common/utilities/context";
import { registerExtensionContext } from "@/runtime/extension-context";
import { scriptManager } from "@/runtime/script-manager";

// noinspection JSUnusedGlobalSymbols
export default defineContentScript({
	matches: ["https://*.torn.com/*"],
	excludeMatches: [
		"https://*.torn.com/logout.php*",
		"https://*.torn.com/api.html*",
		"https://*.torn.com/swagger.php*",
		"https://*.torn.com/swagger/openapi.json*",
		"https://*.torn.com/joblisting.php*",
		"https://*.torn.com/*__cf_chl_tk*",
		"https://wiki.torn.com/*",
		"https://api.torn.com/*",
		"https://api-playground.torn.com/*",
		"https://editor.torn.com/*",
		"https://captures.torn.com/*",
	],

	runAt: "document_start",

	main() {
		registerExtensionContext();

		try {
			scriptManager();
		} catch (error) {
			FEATURE_MANAGER.logError("Failed to run the content script.", error);
		}
	},
});
