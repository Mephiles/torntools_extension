import "./landing-time.css";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { formatTime, textToTime } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { isFlying } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

async function showTime() {
	const destinationTitle = await requireElement("#travel-root [class*='progressTextLineBreaker___']");

	if (findElement(".tt-landing-time", destinationTitle.parentElement!, true)) return;

	const timer = await requireElement("#travel-root time[datetime]");
	const duration = textToTime(timer.textContent);

	const arrival = Date.now() + duration;

	destinationTitle.parentElement!.insertBefore(
		elementBuilder({
			type: "div",
			class: "tt-landing-time",
			children: [elementBuilder({ type: "span", class: "description", text: `Landing at ${formatTime(arrival)}.` })],
		}),
		destinationTitle.nextElementSibling,
	);
}

export default class LandingTimeFeature extends Feature {
	constructor() {
		super("Landing Time", "travel");
	}

	override precondition() {
		return isFlying();
	}

	override isEnabled() {
		return settings.pages.travel.landingTime;
	}

	override async execute() {
		await showTime();
	}

	override storageKeys() {
		return ["settings.pages.travel.landingTime"];
	}
}
