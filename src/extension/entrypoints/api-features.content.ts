import { loadDatabase } from "@common/utilities/storage/database";
import { loadAPIDemo } from "@features/api-demo/api-demo";
import { loadAutoAPIFill } from "@features/auto-api-fill/auto-api-fill";
import { loadAPIPretty } from "@features/auto-pretty/auto-pretty";
import { registerExtensionContext } from "@/runtime/extension-context";

// noinspection JSUnusedGlobalSymbols
export default defineContentScript({
	matches: ["https://*.torn.com/api.html*"],

	runAt: "document_end",

	async main() {
		registerExtensionContext();
		await loadDatabase();

		loadAutoAPIFill();
		loadAPIDemo();
		loadAPIPretty();
	},
});
