import { requireElement } from "@common/utilities/dom/requires.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";

async function addWorth() {
	const eventsListWrapper = await requireElement("[class*='eventsList__']");

	const regexes = [
		/(?<=bought ).*(?= of)|(?<=your points that were on the market for \$).*(?=\.)/g,
		/(?<=bought ).*(?= x )|(?<=from your bazaar for \$).*(?=\.)/g,
		/(?<=You sold )\d+(?=x)|(?<= for \$)[\d,]+/g,
	];

	eventsListWrapper.addEventListener(
		"mouseover",
		(event: MouseEvent) => {
			const target = event.target as Element;
			if (!target.matches("[class*='message__']") || target.className.includes("tt-modified")) return;

			regexes.forEach((regex) => {
				const matches = target.textContent.match(regex);
				if (matches?.length === 2) {
					const totalPrice = parseInt(matches[1].replaceAll(",", ""));
					const quantity = parseInt(matches[0].replaceAll(",", ""));

					target.setAttribute("title", `(worth ${formatNumber(totalPrice / quantity, { currency: true })} each)`);
					target.classList.add("tt-modified");
				}
			});
		},
		{ capture: true },
	);
}

export default class EventWorthFeature extends Feature {
	constructor() {
		super("Event Worth", "events");
	}

	override isEnabled() {
		return settings.pages.events.worth;
	}

	override async execute() {
		await addWorth();
	}

	override storageKeys() {
		return ["settings.pages.events.worth"];
	}
}
