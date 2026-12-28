import { isRecyclingCenter } from "@common/pages/shops-page.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getMoneyOnHand, getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import styles from "./fill-max.module.css";

async function addFillMax() {
	await requireElement(".item-desc");

	findAllElements(".item-desc").forEach((item) => {
		item.classList.add(styles.ttBuyShops);

		const fillMaxButton = elementBuilder({ type: "span", text: "fill max", class: [styles.ttMaxBuy, styles.ttMaxBuyShops] });
		fillMaxButton.addEventListener("click", fillMax);

		const buyButton = findElement(".buy-act-wrap .buy-act button", item);
		buyButton.appendChild(elementBuilder("br"));
		buyButton.appendChild(fillMaxButton);

		const fillMaxOverlay = elementBuilder({ type: "div", class: styles.ttMaxBuyOverlayShops });
		fillMaxOverlay.addEventListener("click", fillMax);

		findElement(".buy-act", item).appendChild(fillMaxOverlay);

		function fillMax(event: MouseEvent) {
			event.stopPropagation();

			let max = convertToNumber(findElement(".instock", item).textContent);
			if (!settings.pages.shops.maxBuyIgnoreCash) {
				const price = convertToNumber(findElement(".price", item).firstChild!.textContent!);
				const money = getMoneyOnHand();

				if (Math.floor(money / price) < max) max = Math.floor(money / price);
			}
			if (max > 100) max = 100;

			findElement<HTMLInputElement>("input[id]", item).value = max.toString();
		}
	});
}

export default class ShopsFillMaxFeature extends Feature {
	constructor() {
		super("Shops Fill Max", "shops");
	}

	override precondition() {
		return getPageStatus().access && !isRecyclingCenter();
	}

	override isEnabled() {
		return settings.pages.shops.fillMax;
	}

	override async execute() {
		await addFillMax();
	}

	override storageKeys() {
		return ["settings.pages.shops.fillMax"];
	}
}
