import { addXHRListener } from "@common/utilities/dom/injecting/listeners.ts";
import { EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";

export function setupCrimesV1Page() {
	addXHRListener(({ detail: { page, ...detail } }) => {
		if (page === "crimes") {
			const step = detail.uri?.step;

			if (step === "main" || step === "docrime" || step === "docrime3") {
				triggerCustomListener(EVENT_CHANNELS.CRIMES_LOADED);
			} else if (step === "docrime2" || step === "docrime4") {
				triggerCustomListener(EVENT_CHANNELS.CRIMES_CRIME);
			}
		}
	});
}
