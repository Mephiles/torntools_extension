import { injectCityItemsMapListeners } from "@common/features/city-items/city-items-map.ts";
import { registerExtensionInjectedScriptContext } from "@/runtime/extension-context.ts";

// noinspection JSUnusedGlobalSymbols
export default defineUnlistedScript(() => {
	registerExtensionInjectedScriptContext();

	injectCityItemsMapListeners();
});
