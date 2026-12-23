import { registerScriptInjector } from "@common/utilities/context";
import { RequestListenerInjector } from "@common/utilities/dom/injecting/script-injector";
import { injectEfficientRehabListeners } from "@features/efficient-rehab/efficient-rehab-listeners";

function injectUserscriptEfficientRehabListeners() {
	injectEfficientRehabListeners(unsafeWindow);
}

const efficientRehabInjector = new RequestListenerInjector(injectUserscriptEfficientRehabListeners);

export function registerEfficientRehabInjector() {
	registerScriptInjector({
		injectEfficientRehab: () => efficientRehabInjector.inject(),
	});
}
