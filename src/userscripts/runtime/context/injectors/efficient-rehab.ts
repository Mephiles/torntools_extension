import { registerScriptInjector } from "@common/utilities/context.ts";
import { RequestListenerInjector } from "@common/utilities/dom/injecting/script-injector.ts";
import { injectEfficientRehabListeners } from "@features/efficient-rehab/efficient-rehab-listeners.ts";

function injectUserscriptEfficientRehabListeners() {
	injectEfficientRehabListeners(unsafeWindow);
}

const efficientRehabInjector = new RequestListenerInjector(injectUserscriptEfficientRehabListeners);

export function registerEfficientRehabInjector() {
	registerScriptInjector({
		injectEfficientRehab: () => efficientRehabInjector.inject(),
	});
}
