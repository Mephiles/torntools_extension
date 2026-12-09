import { injectFetchListeners, RequestListenerInjector } from "@common/utilities/dom/injecting/script-injector";
import { setRuntimeInformation } from "@common/utils/context";
import { DEFAULT_RUNTIME_INFORMATION } from "@common/utils/functions/context-interfaces";

// noinspection JSUnusedGlobalSymbols
export default defineUnlistedScript(() => {
	setRuntimeInformation(DEFAULT_RUNTIME_INFORMATION);
	new RequestListenerInjector(injectFetchListeners).inject();
});
