import { isOwnCompany } from "@common/pages/company-page.ts";
import { elementBuilder, getHashParameters } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { convertToNumber, dropDecimals } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus, REACT_UPDATE_VERSIONS, updateReactInput } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import styles from "./company-stock-fill.module.css";

function addListener() {
	addCustomListener(EVENT_CHANNELS.COMPANY_STOCK_PAGE, () => addFillStockButton(true));
}

async function addFillStockButton(add: boolean = false) {
	if (!add && getHashParameters().get("option") !== "stock") return;

	(await requireElement("form[action*='stock'] .order ~ a")).insertAdjacentElement(
		"afterend",
		elementBuilder({
			type: "div",
			class: styles.ttFillStockWrapper,
			children: [elementBuilder({ type: "button", class: ["tt-btn", styles.ttFillStock], text: "FILL STOCK", events: { click: fillStock } })],
		}),
	);
}

async function fillStock() {
	const stockForm = await requireElement("form[action*='stock']");
	const storageCapacity = findAllElements(".storage-capacity > *", stockForm).map((x) => convertToNumber(x.dataset.initial));
	const usableCapacity = storageCapacity[1] - storageCapacity[0];
	const totalSoldDaily = convertToNumber(findElement(".stock-list > li.total .sold-daily", stockForm).textContent);

	findAllElements(".stock-list > li:not(.total):not(.quantity)", stockForm).forEach((stockItem) => {
		const soldDaily = convertToNumber(findElement(".sold-daily", stockItem).lastChild!.textContent);

		let neededStock = dropDecimals((soldDaily / totalSoldDaily) * usableCapacity);
		neededStock = Math.max(0, neededStock);

		updateReactInput(findElement("input", stockItem), neededStock, { version: REACT_UPDATE_VERSIONS.DOUBLE_DEFAULT });
	});
}

export default class CompanyStockFillFeature extends Feature {
	constructor() {
		super("Company Stock Fill", "companies");
	}

	override precondition() {
		return getPageStatus().access && isOwnCompany;
	}

	override isEnabled() {
		return settings.pages.companies.autoStockFill;
	}

	override initialise() {
		addListener();
	}

	override async execute() {
		await addFillStockButton(false);
	}

	override async reload() {
		await addFillStockButton(true);
	}

	override storageKeys() {
		return ["settings.pages.companies.autoStockFill"];
	}
}
