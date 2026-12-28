import { DEFAULT_RUNTIME_INFORMATION } from "@common/utilities/context-interfaces.ts";
import { setRuntimeInformation } from "@common/utilities/context.ts";
import { injectFetchListeners, RequestListenerInjector } from "@common/utilities/dom/injecting/script-injector.ts";

// noinspection JSUnusedGlobalSymbols
export default defineUnlistedScript(() => {
	setRuntimeInformation(DEFAULT_RUNTIME_INFORMATION);
	new RequestListenerInjector(injectFetchListeners).inject();
});
