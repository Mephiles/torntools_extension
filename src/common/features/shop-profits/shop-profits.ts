import "./shop-profits.css";
import { isRecyclingCenter } from "@common/pages/shops-page.ts";
import { ITEM_RESOLVER } from "@common/utilities/context.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { PHFillCaretDown, PHFillCaretUp } from "@common/utilities/icons/phosphor-icons.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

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
		return getPageStatus().access && !isRecyclingCenter();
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
