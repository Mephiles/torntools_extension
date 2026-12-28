import { elementBuilder, getSearchParameters } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addXHRListener } from "@common/utilities/dom/injecting/listeners.ts";
import { requireElementOptionally } from "@common/utilities/dom/requires.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function initialiseListener() {
	addXHRListener(async ({ detail: { page, xhr } }) => {
		if (page === "page" && (xhr.responseURL.includes("tab=parts") || xhr.responseURL.includes("tab=cars") || xhr.responseURL.includes("race_carlist.js")))
			await addPercentage();
	});
}

async function addPercentage() {
	await requireElementOptionally(".enlisted-stat");

	if (findElement(".tt-win-percentage", true)) return;

	const REGEX = /(Races won:) (\d)*|(Races entered:) (\d)*/;

	findAllElements(".enlist-info").forEach((stat) => {
		const values = findAllElements(".enlisted-stat > li", stat)
			.map((item) => item.textContent.replaceAll(/[^\w :]/g, "").trim())
			.filter((text) => REGEX.test(text))
			.map((text) => convertToNumber(text));

		let text: string;
		if (values[0] === 0) text = "• Win Percentage: 0%";
		else text = `• Win Percentage: ${((values[0] / values[1]) * 100).toFixed(2)}%`;

		findElement(".enlisted-stat", stat).insertAdjacentElement("beforeend", elementBuilder({ type: "li", class: "tt-win-percentage", text: text }));
	});
}

export default class CarWinPercentageFeature extends Feature {
	constructor() {
		super("Car Win Percentage", "racing");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.racing.winPercentage;
	}

	override initialise() {
		initialiseListener();
	}

	override async execute() {
		if (["cars", "parts"].includes(getSearchParameters().get("tab")!)) await addPercentage();
	}

	override storageKeys() {
		return ["settings.pages.racing.winPercentage"];
	}
}
