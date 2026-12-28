import { EVENT_HANDLER } from "@common/utilities/context.ts";
import { EVENT_CHANNELS } from "@common/utilities/events.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import type { JQuery } from "@common/utilities/type-helper.ts";

declare const $: (selector: string) => JQuery;

export function injectEfficientRehabListeners(pageWindow: Window = window) {
	EVENT_HANDLER.registerListenerCrossWorld(pageWindow, EVENT_CHANNELS.EFFICIENT_REHAB, ({ ticks }) => {
		const $slider = $("#rehub-progress .ui-slider");
		const rehabPercentages = JSON.parse($slider.attr("data-percentages")!) || [];

		if (!(ticks in rehabPercentages)) {
			logger.warn("Failed to update the rehab amount due to it being an invalid amount of ticks", rehabPercentages);
			return;
		}

		const percentage = rehabPercentages[ticks];

		$slider.slider("value", percentage).slider("option", "slide")({}, { value: $slider.slider("value") });
	});
	EVENT_HANDLER.triggerEventCrossWorld(pageWindow, EVENT_CHANNELS.EFFICIENT_REHAB__INJECTED);
}
