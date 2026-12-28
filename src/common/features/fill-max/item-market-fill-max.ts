import "./item-market-fill-max.css";
import { mobile, tablet } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getMoneyOnHand, getPageStatus, updateReactInput } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function addListener() {
	document.addEventListener("click", (event) => {
		const target = event.target as Element;
		if (!target?.matches("[class*='rowWrapper__'] [class*='available__']")) return;

		const listing = target.closest("li")!;

		// The purchase amount input is not visible in mobiles and tablets until
		// the Buy icon is clicked. Hence exit early.
		if ((mobile || tablet) && !listing.children[0].matches("[class*='sellerRow__'][class*='expanded__']")) return;

		const quantityAvailable = convertToNumber(findElement("[class*='available__']", listing).textContent);
		const moneyOnHand = getMoneyOnHand();
		const itemPrice = convertToNumber(findElement("[class*='price__']", listing).textContent);
		const purchasableQuantity = Math.min(quantityAvailable, Math.floor(moneyOnHand / itemPrice));

		const quantityInput = findElement<HTMLInputElement>(".input-money-group input:not([type])", listing);
		updateReactInput(quantityInput, purchasableQuantity);
	});
}

async function addButton() {
	const itemMarketRoot = await requireElement("#item-market-root");

	itemMarketRoot.classList.add("tt-show-fill-max");
}

export default class ItemMarketFillMaxFeature extends Feature {
	constructor() {
		super("Item Market Fill Max", "item market");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.itemmarket.fillMax;
	}

	override initialise() {
		addListener();
	}

	override async execute() {
		await addButton();
	}

	override storageKeys() {
		return ["settings.pages.itemmarket.fillMax"];
	}
}
