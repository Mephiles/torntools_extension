import { registerScriptInjector } from "@common/utilities/context.ts";
import { injectXhrListeners, RequestListenerInjector } from "@common/utilities/dom/injecting/script-injector.ts";

const xhrListenerInjector = new RequestListenerInjector(injectXhrListeners);

export function registerXHRInjector() {
	registerScriptInjector({
		injectXHR: () => xhrListenerInjector.inject(),
	});
}
