import { registerScriptInjector } from "@common/utilities/context";
import { RequestListenerInjector } from "@common/utilities/dom/injecting/script-injector";
import { injectCityItemsMapListeners } from "@features/city-items/city-items-map";

function injectUserscriptCityItemsMapListeners() {
	injectCityItemsMapListeners(unsafeWindow);
}

const cityItemsMapListenerInjector = new RequestListenerInjector(injectUserscriptCityItemsMapListeners);

export function registerCityItemsMapInjector() {
	registerScriptInjector({
		injectCityItemsMap: () => cityItemsMapListenerInjector.inject(),
	});
}
