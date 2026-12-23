import { registerScriptInjector } from "@common/utilities/context";
import { injectFetchListeners, RequestListenerInjector } from "@common/utilities/dom/injecting/script-injector";

const fetchListenerInjector = new RequestListenerInjector(injectFetchListeners);

export function registerFetchInjector() {
	registerScriptInjector({
		injectFetch: () => fetchListenerInjector.inject(),
	});
}
