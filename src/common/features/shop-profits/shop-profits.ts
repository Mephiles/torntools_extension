import "./shop-profits.css";
import { PHFillCaretDown, PHFillCaretUp } from "@common/utilities/icons/phosphor-icons";
import { ITEM_RESOLVER } from "@common/utils/context";
import { settings } from "@common/utils/data/database";
import { elementBuilder } from "@common/utils/functions/dom";
import { findAllElements, findElement } from "@common/utils/functions/find-elements";
import { formatNumber } from "@common/utils/functions/formatting";
import { requireElement } from "@common/utils/functions/requires";
import { getPageStatus } from "@common/utils/functions/torn";
import { Feature } from "@features/feature";

async function showProfits() {
	await requireElement(".item-desc");

	for (const item of findAllElements(".item-desc")) {
		const priceElement = findElement(".price", item);
		if (priceElement.classList.contains("tt-modified")) continue;
		priceElement.classList.add("tt-modified");

		const id = parseInt(findElement(".item", item).getAttribute("itemid")!);

		const price = parseInt(priceElement.firstChild!.textContent!.replaceAll(/[$,]/g, ""));
		const fullItem = ITEM_RESOLVER.getFullItem(id);
		if (!fullItem) continue;

		const value = fullItem.value.market_price;

		const profit = value - price;

		const profitElement = elementBuilder({ type: "span", class: "tt-profit" });
		if (profit > 0) {
			profitElement.classList.add("positive");
			profitElement.appendChild(PHFillCaretUp({ class: "profit-icon" }));
		} else if (profit < 0) {
			profitElement.classList.add("negative");
			profitElement.appendChild(PHFillCaretDown({ class: "profit-icon" }));
		}
		profitElement.appendChild(document.createTextNode(formatNumber(profit, { currency: true })));

		priceElement.appendChild(profitElement);
	}
}

export default class ShopProfitsFeature extends Feature {
	constructor() {
		super("Shop Profits", "shops");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override requirements() {
		if (!ITEM_RESOLVER.hasFullItems()) return "No API access.";
		return true;
	}

	override isEnabled() {
		return settings.pages.shops.profit;
	}

	override async execute() {
		await showProfits();
	}

	override storageKeys() {
		return ["settings.pages.shops.profit"];
	}
}
