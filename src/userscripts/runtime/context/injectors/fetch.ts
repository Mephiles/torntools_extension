import { registerScriptInjector } from "@common/utilities/context.ts";
import { injectFetchListeners, RequestListenerInjector } from "@common/utilities/dom/injecting/script-injector.ts";

const fetchListenerInjector = new RequestListenerInjector(injectFetchListeners);

export function registerFetchInjector() {
	registerScriptInjector({
		injectFetch: () => fetchListenerInjector.inject(),
	});
}
