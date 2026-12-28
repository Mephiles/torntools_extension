import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";

function initialise() {
	new MutationObserver(async (mutations) => {
		if (mutations[0].removedNodes.length > 1) return;

		await startFeature();
	}).observe(findElement(".users-point-sell"), { childList: true });
}

async function startFeature() {
	await requireElement(".users-point-sell");

	removeConfirmation();
}

function removeConfirmation() {
	for (const item of findAllElements(".users-point-sell > li:not(.yes) > span[href]")) {
		const url = item.getAttribute("href")!;
		if (settings.scripts.noConfirm.pointsMarketRemove && url.includes("ajax_action=remove")) {
			item.classList.add("yes");
			item.setAttribute("href", url.replace("ajax_action=remove", "ajax_action=remove1"));
		} else if (settings.scripts.noConfirm.pointsMarketBuy && url.includes("ajax_action=buy")) {
			item.classList.add("yes");
			item.setAttribute("href", url.replace("ajax_action=buy", "ajax_action=buy1"));
		}
	}
}

export default class NoConfirmPointsMarketFeature extends Feature {
	constructor() {
		super("Points Market No Confirm", "points");
	}

	override isEnabled() {
		return settings.scripts.noConfirm.pointsMarketRemove || settings.scripts.noConfirm.pointsMarketBuy;
	}

	override initialise() {
		initialise();
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys() {
		return ["settings.scripts.noConfirm.pointsMarketRemove", "settings.scripts.noConfirm.pointsMarketBuy"];
	}
}
