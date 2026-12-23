import { registerScriptInjector } from "@common/utilities/context";
import { injectXhrListeners, RequestListenerInjector } from "@common/utilities/dom/injecting/script-injector";

const xhrListenerInjector = new RequestListenerInjector(injectXhrListeners);

export function registerXHRInjector() {
	registerScriptInjector({
		injectXHR: () => xhrListenerInjector.inject(),
	});
}
