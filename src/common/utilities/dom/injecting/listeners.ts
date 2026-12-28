import { SCRIPT_INJECTOR } from "@common/utilities/context.ts";
import type { FetchDetails, XHRDetails } from "@common/utilities/dom/injecting/script-injector.ts";

export const EVENT_CHANNEL_FETCH = "tt-fetch";
export const EVENT_CHANNEL_XHR = "tt-xhr";

type CustomEventInitWithRequiredDetail<T> = EventInit & { detail: T };

function hasEventDetail<T>(event: CustomEventInit<T>): event is CustomEventInitWithRequiredDetail<T> {
	return typeof event.detail !== "undefined";
}

export function addFetchListener(callback: (event: CustomEventInitWithRequiredDetail<FetchDetails>) => void) {
	SCRIPT_INJECTOR.injectFetch();

	window.addEventListener(EVENT_CHANNEL_FETCH, (event: CustomEventInit<FetchDetails>) => {
		if (!hasEventDetail(event)) return;

		callback(event);
	});
}

export function addXHRListener(callback: (event: CustomEventInitWithRequiredDetail<XHRDetails>) => void) {
	SCRIPT_INJECTOR.injectXHR();

	window.addEventListener(EVENT_CHANNEL_XHR, (event: CustomEventInit<XHRDetails>) => {
		if (!hasEventDetail(event)) return;

		callback(event);
	});
}
