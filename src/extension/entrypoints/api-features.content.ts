import { loadDatabase } from "@common/utilities/storage/database.ts";
import { loadAPIDemo } from "@features/api-demo/api-demo.ts";
import { loadAutoAPIFill } from "@features/auto-api-fill/auto-api-fill.ts";
import { loadAPIPretty } from "@features/auto-pretty/auto-pretty.ts";
import { registerExtensionContext } from "@/runtime/extension-context.ts";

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
