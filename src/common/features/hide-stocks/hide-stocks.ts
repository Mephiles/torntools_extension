import { findAllElements, findElement } from "@common/utilities/dom/find-elements";
import { requireElement } from "@common/utilities/dom/requires";
import { settings } from "@common/utilities/storage/database";
import { createMessageBox, getPageStatus } from "@common/utils/functions/torn";
import { Feature } from "@features/feature";
import styles from "./hide-stocks.module.css";

async function hideStocks() {
	await requireElement("#stockmarketroot [class*='stock___'][id]");
	unhideStocks();
	findAllElements("#stockmarketroot [class*='stock___'][id]").forEach((stockNode) => {
		if (settings.hideStocks.some((x) => x === stockNode.getAttribute("id"))) {
			stockNode.classList.add(styles.hiddenStock);
		}
	});
	findElement("#stockmarketroot [class*='appHeaderWrapper__']").insertAdjacentElement(
		"afterend",
		createMessageBox("Some stocks have been hidden.", { class: styles.ttStocksHidden }),
	);
}

function unhideStocks() {
	findAllElements("#stockmarketroot .tt-hidden[class*='stock___'][id]").forEach((stockNode) => stockNode.classList.remove(styles.hiddenStock));
	findElement(".tt-stocks-hidden", true)?.remove();
}

export default class HideStocksFeature extends Feature {
	constructor() {
		super("Hide Stocks", "stocks");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.hideStocks.length > 0;
	}

	override async execute() {
		await hideStocks();
	}

	override storageKeys() {
		return ["settings.hideStocks"];
	}
}
