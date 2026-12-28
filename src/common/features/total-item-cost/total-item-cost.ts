import "./total-item-cost.css";
import { elementBuilder, isElement } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElementOptionally } from "@common/utilities/dom/requires.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function initialiseListeners() {
	document.addEventListener("click", (event) => {
		if (
			!isElement(event.target) ||
			!Array.from(event.target.classList).some((c) => c.startsWith("controlPanelButton__")) ||
			!event.target.ariaLabel?.includes("Buy")
		) {
			return;
		}

		void addPrice();
	});
}

async function addPrice() {
	const price = await requireElementOptionally("[class*='buyMenu_'] [class*='price_']");
	if (!price) return;

	if (findElement("#tt-total-cost", true)) return;

	findElement("[class*='buyMenu_'] [class*='amount_']").insertAdjacentElement("beforeend", elementBuilder({ type: "span", id: "tt-total-cost" }));
	const inputElement = findElement<HTMLInputElement>("[class*='buyMenu_'] [class*='buyForm_'] input[class*='numberInput_']");
	changeTotalPrice(parseInt(inputElement.value));
	inputElement.addEventListener("input", (event) => changeTotalPrice(parseInt((event.target as HTMLInputElement).value)));
}

function changeTotalPrice(amount: number) {
	const stock = parseInt(findElement("[class*='buyMenu_'] [class*='amount_']").textContent.split(")")[0].replaceAll(/\D+/g, ""));
	const price = parseInt(findElement("[class*='buyMenu_'] [class*='price_']").textContent.split("$")[1].replaceAll(",", ""));
	if (amount > stock) amount = stock;
	if (findElement("#tt-total-cost", true)) findElement("#tt-total-cost").innerHTML = formatNumber(price * amount, { currency: true });
}

export default class TotalItemCostFeature extends Feature {
	constructor() {
		super("Total Item Cost", "bazaar");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.bazaar.itemsCost;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await addPrice();
	}

	override storageKeys() {
		return ["settings.pages.bazaar.itemsCost"];
	}
}
