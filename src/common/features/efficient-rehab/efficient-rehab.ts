import "./efficient-rehab.css";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { EVENT_HANDLER, SCRIPT_INJECTOR } from "@common/utilities/context.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addXHRListener } from "@common/utilities/dom/injecting/listeners.ts";
import { requireCondition, requireElement } from "@common/utilities/dom/requires.ts";
import { EVENT_CHANNELS } from "@common/utilities/events.ts";
import { applyPlural, convertToNumber } from "@common/utilities/formatting.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";

let isInjected = false;
let knownPercentages: any;

function addListener() {
	EVENT_HANDLER.registerListenerCrossWorld(window, EVENT_CHANNELS.EFFICIENT_REHAB__INJECTED, () => (isInjected = true));
	SCRIPT_INJECTOR.injectEfficientRehab();

	addXHRListener(async ({ detail }) => {
		if (!("json" in detail)) return;

		const { page, xhr, json } = detail;

		if (page === "travelagency") {
			const params = new URLSearchParams(xhr.requestBody);
			const step = params.get("step");

			if (step === "tryRehab") {
				removeInformation();
				void showInformation();
			} else if (step === "checkAddiction" && json) {
				knownPercentages = json.percentages;
				removeInformation();
				void showInformation();
			}
		}
	});
}

async function showInformation() {
	await requireCondition(() => isInjected);

	const percentages = knownPercentages ?? JSON.parse((await requireElement("#rehub-progress .range-slider-data")).dataset.percentages!);

	const maxRehabs = parseInt(Object.keys(percentages).reverse()[0]);
	const { safe } = calculateSafeRehabs();

	const informationElement = elementBuilder({
		type: "div",
		class: "tt-efficient-rehab",
		children: ["For full efficiency, leave at least ", elementBuilder({ type: "span", class: "tt-efficient-rehab--amount", text: safe }), " rehabs. "],
	});
	if (safe >= maxRehabs) {
		informationElement.appendChild(document.createTextNode("This means that you "));
		informationElement.appendChild(elementBuilder({ type: "span", class: "tt-efficient-rehab--amount tt-efficient-rehab--too-much", text: "shouldn't" }));
		informationElement.appendChild(document.createTextNode(" rehab at all."));
	} else {
		informationElement.appendChild(document.createTextNode("This means that you should rehab up to "));
		informationElement.appendChild(elementBuilder({ type: "span", class: "tt-efficient-rehab--amount", text: maxRehabs - safe }));
		informationElement.appendChild(document.createTextNode(` time${applyPlural(maxRehabs - safe)}.`));
	}

	if (settings.pages.travel.efficientRehabSelect) {
		const selectRehabs = Math.min(Math.max(maxRehabs - safe, 1), calculateMaximumAffordableRehabs() ?? maxRehabs);
		EVENT_HANDLER.triggerEventCrossWorld(window, EVENT_CHANNELS.EFFICIENT_REHAB, { ticks: selectRehabs });
		adjustSlider(selectRehabs);
	}

	findElement(".rehab-desc").insertAdjacentElement("afterend", informationElement);
}

/*
 * Based on https://www.torn.com/forums.php#/p=threads&f=61&t=16326392
 */
function calculateSafeRehabs() {
	const rehabsDone = userdata.personalstats.drugs.rehabilitations.amount;

	const costAP = rehabsDone <= 19_232 ? rehabsDone * 12.85 + 2_857.14 : 250_000;
	const rehabAP = parseInt(Math.round((250_000 / costAP) * 100).toString()) / 100;

	return {
		minimum: Math.ceil(20 / rehabAP),
		safe: Math.ceil(19 / rehabAP + 1),
	};
}

function calculateMaximumAffordableRehabs() {
	const costPerRehabElement = findElement(".money[data-cost]", true);
	if (!costPerRehabElement) return null;

	const costPerRehab = convertToNumber(costPerRehabElement.dataset.cost!);
	const money = convertToNumber(findElement(".rehab-progress-wrap .money[data-money]").dataset.money);

	return Math.floor(money / costPerRehab);
}

function removeInformation() {
	findAllElements(".tt-efficient-rehab").forEach((x) => x.remove());
}

type AvailablePercentages = Record<string, number>;

function adjustSlider(ticks: number) {
	const slider = findElement("#rehub-progress .ui-slider", true);
	if (!slider) return;

	const availablePercentages: AvailablePercentages = JSON.parse(slider.getAttribute("data-percentages")!) || {};
	const width = !availablePercentages[2]
		? slider.clientWidth
		: (slider.clientWidth / (100 - availablePercentages[1])) * (availablePercentages[ticks] - availablePercentages[1]) || 0;

	findElement(".range-slider-track", slider).style.left = `${width}px`;
}

export default class EfficientRehabFeature extends Feature {
	constructor() {
		super("Efficient Rehab", "travel");
	}

	override isEnabled() {
		return settings.pages.travel.efficientRehab;
	}

	override requirements() {
		if (!hasAPIData() || !settings.apiUsage.user.personalstats) return "No API access.";

		return true;
	}

	override initialise() {
		addListener();
	}

	override async execute() {
		await showInformation();
	}

	override storageKeys() {
		return ["settings.pages.travel.efficientRehab", "settings.apiUsage.user.personalstats"];
	}
}
