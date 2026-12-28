import "./shop-filters.css";
import { isRecyclingCenter } from "@common/pages/shops-page.ts";
import { ITEM_RESOLVER, ttStorage } from "@common/utilities/context.ts";
import { elementBuilder, mobile, tablet } from "@common/utilities/dom/dom.ts";
import { createCheckboxList } from "@common/utilities/dom/elements/checkbox-list/checkbox-list.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { filters, settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

type ShopFilterId = "hideLoss" | "hideUnder100";

interface LocalFilters {
	filters?: {
		getSelections: () => ShopFilterId[];
	};
}

const localFilters: LocalFilters = {};

async function addFilters() {
	const title = await requireElement(".buy-items-wrap > [role*='heading']");

	const shopFilters = createCheckboxList({
		items: [
			{ id: "hideLoss", description: mobile || tablet ? "Only profit" : "Hide items with loss" },
			{ id: "hideUnder100", description: mobile || tablet ? "Enough stock" : "Hide items under 100 stock" },
		],
		orientation: "row",
	});

	shopFilters.setSelections([...(filters.shops.hideLoss ? ["hideLoss"] : []), ...(filters.shops.hideUnder100 ? ["hideUnder100"] : [])]);

	shopFilters.onSelectionChange(filtering);
	localFilters.filters = { getSelections: shopFilters.getSelections as () => ShopFilterId[] };

	void filtering();

	title.appendChild(
		elementBuilder({
			type: "div",
			class: "tt-shop-filters tt-theme",
			children: [shopFilters.element],
		}),
	);
}

async function filtering() {
	await requireElement(".item-desc");

	const checkboxes = localFilters.filters?.getSelections() ?? [];
	const hideLoss = checkboxes.includes("hideLoss");
	const hideUnder100 = checkboxes.includes("hideUnder100");

	await ttStorage.change({ filters: { shops: { hideLoss, hideUnder100 } } });

	for (const element of findAllElements(".buy-items-wrap .items-list > li:not(.empty, .clear)")) {
		const itemElement = findElement(".item", element);
		const itemIdAttr = itemElement.getAttribute("itemid");
		if (!itemIdAttr) continue;

		const id = convertToNumber(itemIdAttr);
		const item = ITEM_RESOLVER.getFullItem(id);
		if (!item) continue;

		const priceText = findElement(".price", element).firstChild?.textContent ?? "";
		const price = convertToNumber(priceText);

		const profitable = item.value.market_price - price > 0;
		if (hideLoss && !profitable) {
			element.classList.add("tt-hidden");
			continue;
		}

		if (hideUnder100 && convertToNumber(findElement(".instock", element).textContent) < 100) {
			element.classList.add("tt-hidden");
			continue;
		}

		element.classList.remove("tt-hidden");
	}
}

export default class ShopFiltersFeature extends Feature {
	constructor() {
		super("Shop Filters", "shops");
	}

	override precondition() {
		return getPageStatus().access && !isRecyclingCenter();
	}

	override requirements() {
		if (!ITEM_RESOLVER.hasFullItems()) return "No API access.";
		return true;
	}

	override isEnabled() {
		return settings.pages.shops.filters;
	}

	override async execute() {
		await addFilters();
	}

	override storageKeys() {
		return ["settings.pages.shops.filters"];
	}
}
