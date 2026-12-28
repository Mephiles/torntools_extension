import { requireDOMContentLoaded, requireElement, requireElementOptionally } from "@common/utilities/dom/requires.ts";
import { EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";
import { textToTime } from "@common/utilities/formatting.ts";
import { getPageStatus, isAbroad, isFlying } from "@common/utilities/torn.ts";
import type { TravelCountry, TravelType } from "@common/utilities/torn.ts";

export async function setupTravelHomePage() {
	await requireDOMContentLoaded();

	if (isFlying() || isAbroad()) return;
	if (!getPageStatus().access) return;

	requireElement("[class*='dest___'] [class*='fromToValue___']").then((destinationElement) => {
		new MutationObserver(() => {
			const country: TravelCountry = destinationElement.textContent.toLowerCase().replaceAll(" ", "_") as TravelCountry;

			triggerCustomListener(EVENT_CHANNELS.TRAVEL_HOME__SELECT_COUNTRY, { country });
		}).observe(destinationElement, { characterData: true, subtree: true });
	});
	requireElement("[class*='flightTypeOption___'] [class*='label___']").then((flightTypeElement) => {
		new MutationObserver(() => {
			const type: TravelType = flightTypeElement.textContent.toLowerCase() as TravelType;

			triggerCustomListener(EVENT_CHANNELS.TRAVEL_HOME__SELECT_TYPE, { type });
		}).observe(flightTypeElement, { characterData: true, subtree: true });
	});
}

export async function getTravelDuration() {
	const durationElement = await requireElementOptionally("[class*='flightType___'] [class*='duration___']");
	if (!durationElement) return;

	const durationText = durationElement.textContent;

	return textToTime(durationText);
}
