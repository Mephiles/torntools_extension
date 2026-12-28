import "./highlight-cheap-items.css";
import { ITEM_RESOLVER } from "@common/utilities/context.ts";
import { getHashParameters } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { BACKGROUND_SERVICE } from "@extension/services/proxy-services.ts";
import { Feature } from "@features/feature.ts";

interface ItemEntry {
	element: Element;
	price: number;
	id: number;
}

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.ITEMMARKET_CATEGORY_ITEMS, ({ list }) => {
		highlightItems(findAllElements("[class*='itemList___'] > li:not(.tt-highlight-modified)", list));
	});
	addCustomListener(EVENT_CHANNELS.ITEMMARKET_CATEGORY_ITEMS_UPDATE, ({ item }) => highlightItems([item]));
	addCustomListener(EVENT_CHANNELS.ITEMMARKET_ITEMS, ({ item, list }) => highlightSellers(item, list, false));
	addCustomListener(EVENT_CHANNELS.ITEMMARKET_ITEMS_UPDATE, ({ item, list }) => highlightSellers(item, list, true));
	addCustomListener(EVENT_CHANNELS.WINDOW__FOCUS, () => {
		removeHighlights();
		highlightEverything();
	});
}

function highlightEverything() {
	const categoryItems = findAllElements("[class*='itemList___'] > li:not(.tt-highlight-modified)")
		.map<ItemEntry | null>((element) => {
			const image = findElement<HTMLImageElement>("img.torn-item", element, true);
			if (!image) return null;

			return {
				element,
				id: convertToNumber(image.src),
				price: convertToNumber(findElement("[class*='priceAndTotal'] > span", element).textContent),
			};
		})
		.filter((item) => item !== null);

	handleCategoryItems(categoryItems);

	let id: number | undefined;
	const params = getHashParameters();
	if (params.has("itemID")) {
		id = parseInt(params.get("itemID")!);
	} else {
		const wrapper = findElement("[class*='sellerListWrapper___']", true);
		if (wrapper?.previousElementSibling) {
			const image = findElement<HTMLImageElement>("img.torn-item", wrapper.previousElementSibling, true);
			if (!image) return;

			id = convertToNumber(image.src);
		}
	}

	if (id !== undefined) {
		const itemSellers = findAllElements("[class*='rowWrapper___']:not(.tt-highlight-modified)")
			.map<ItemEntry | null>((element) => {
				const priceElement = findElement("[class*='price___']", element, true);
				if (!priceElement) return null;

				return {
					element,
					price: convertToNumber(priceElement.textContent),
					id,
				};
			})
			.filter((item) => item !== null);

		handleItemSellers(id, itemSellers);
	}

	if (params.has("itemID")) {
		const id = parseInt(params.get("itemID")!);
		const itemSellers = findAllElements("[class*='rowWrapper___']:not(.tt-highlight-modified)")
			.map<ItemEntry | null>((element) => {
				const priceElement = findElement("[class*='price___']", element, true);
				if (!priceElement) return null;

				return {
					element,
					price: convertToNumber(priceElement.textContent),
					id,
				};
			})
			.filter((item) => item !== null);

		handleItemSellers(id, itemSellers);
	}
}

function highlightItems(items: Element[]) {
	const itemEntries = items
		.map<ItemEntry | null>((element) => {
			const image = findElement<HTMLImageElement>("img.torn-item", element, true);
			if (!image) return null;

			const priceElement = findElement("[class*='priceAndTotal'] > span", element, true);
			if (!priceElement) return null;

			return {
				element,
				id: convertToNumber(image.src),
				price: convertToNumber(priceElement.textContent),
			};
		})
		.filter((item) => item !== null);

	handleCategoryItems(itemEntries);
}

function highlightSellers(item: number, list: Element, includeModified: boolean) {
	const itemEntries = findAllElements(
		`[class*='rowWrapper___']${includeModified ? "" : ":not(.tt-highlight-modified)"},[class*='sellerRow___']:not(:first-child)${includeModified ? "" : ":not(.tt-highlight-modified)"}`,
		list,
	)
		.filter((element) => !!findElement("[class*='price___']", element, true))
		.map<ItemEntry>((element) => ({
			element,
			price: convertToNumber(findElement("[class*='price___']", element).textContent),
			id: item,
		}));

	handleItemSellers(item, itemEntries);
}

/**
 * Should highlight the given item based on the price?
 */
function shouldHighlight(id: number, price: number) {
	const threshold = settings.pages.itemmarket.highlightCheapItems;
	if (threshold == null) return false;

	const percentage = 1 - threshold / 100;

	const value = ITEM_RESOLVER.getFullItem(id)?.value?.market_price;
	if (!value) return false;

	return value * percentage >= price;
}

function handleCategoryItems(items: ItemEntry[]) {
	let triggered = false;
	items.forEach(({ id, price, element }) => {
		if (shouldHighlight(id, price)) {
			element.classList.add("tt-highlight-item", "tt-highlight-modified");
			triggered = true;
		} else {
			element.classList.remove("tt-highlight-item");
			element.classList.add("tt-highlight-modified");
		}
	});

	if (triggered) playSound();
}

function handleItemSellers(id: number, items: ItemEntry[]) {
	items.forEach(({ price, element }) => {
		if (shouldHighlight(id, price)) {
			element.classList.add("tt-highlight-item", "tt-highlight-modified");
		} else {
			element.classList.remove("tt-highlight-item");
			element.classList.add("tt-highlight-modified");
		}
	});
}

function removeHighlights() {
	findAllElements(".tt-highlight-item").forEach((item) => item.classList.remove("tt-highlight-item"));
	findAllElements(".tt-highlight-modified").forEach((item) => item.classList.remove("tt-highlight-modified"));
}

function playSound() {
	if (!settings.pages.itemmarket.highlightCheapItemsSound) return;

	void BACKGROUND_SERVICE.playNotificationSound(settings.notifications.sound, settings.notifications.volume);
}

export default class HighlightCheapItemsFeature extends Feature {
	constructor() {
		super("Highlight Cheap Items", "item market");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.itemmarket.highlightCheapItems !== null;
	}

	override initialise() {
		initialiseListeners();
	}

	override execute() {
		highlightEverything();
	}

	override storageKeys() {
		return ["settings.pages.itemmarket.highlightCheapItems", "settings.pages.itemmarket.highlightCheapItemsSound"];
	}

	override async requirements() {
		if (!ITEM_RESOLVER.hasFullItems()) return "No API access.";

		return true;
	}
}
