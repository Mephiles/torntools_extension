import { registerScriptInjector } from "@common/utilities/context.ts";
import { RequestListenerInjector } from "@common/utilities/dom/injecting/script-injector.ts";
import { injectCityItemsMapListeners } from "@features/city-items/city-items-map.ts";

function injectUserscriptCityItemsMapListeners() {
	injectCityItemsMapListeners(unsafeWindow);
}

const cityItemsMapListenerInjector = new RequestListenerInjector(injectUserscriptCityItemsMapListeners);

export function registerCityItemsMapInjector() {
	registerScriptInjector({
		injectCityItemsMap: () => cityItemsMapListenerInjector.inject(),
	});
}
