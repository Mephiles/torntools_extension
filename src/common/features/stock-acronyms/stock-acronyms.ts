import "./stock-acronyms.css";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { settings, stockdata } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

async function addAcronyms() {
	await requireElement("[class*='stockMarket__'] ul[class*='stock__'] [class*='nameContainer__']");

	for (const stockName of findAllElements("[class*='stockMarket__'] ul[class*='stock__'] [class*='stockName__']")) {
		const container = findElement("[class*='nameContainer__']", stockName);
		const id = parseInt(stockName.closest("[class*='stock___']")!.id);
		const stock = stockdata.stocks.find((s) => s.id === id);
		if (!stock) continue;

		const acronym = stock.acronym;

		container.classList.add("tt-acronym-container");
		container.insertAdjacentElement("afterbegin", elementBuilder({ type: "span", class: "tt-acronym", text: `(${acronym}) `, dataset: { acronym } }));
	}
}

export default class StockAcronymsFeature extends Feature {
	constructor() {
		super("Stock Acronyms", "stocks");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";
		return true;
	}

	override isEnabled() {
		return settings.pages.stocks.acronyms;
	}

	override async execute() {
		await addAcronyms();
	}

	override storageKeys() {
		return ["settings.pages.stocks.acronyms"];
	}
}
