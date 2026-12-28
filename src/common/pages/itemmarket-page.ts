import { checkDevice, getHashParameters, isElement, mobile, tablet } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addFetchListener } from "@common/utilities/dom/injecting/listeners.ts";
import { requireDOMContentLoaded, requireElement } from "@common/utilities/dom/requires.ts";
import { EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";

export async function setupItemMarketPage() {
	await requireDOMContentLoaded();

	const { mobile, tablet } = await checkDevice();

	addFetchListener(({ detail: { page, json, fetch } }) => {
		if (page !== "page" || !json) return;

		const params = new URL(fetch.url).searchParams;
		const sid = params.get("sid");
		if (sid !== "iMarket") return;

		const step = params.get("step");

		if (step === "getShopList" || step === "searchItem") {
			requireElement(".react-loading-skeleton", { invert: true })
				.then(() => requireElement("[class*='itemList___'],[class*='noItems___']"))
				.then(handleItemList);
		} else if (step === "getListing") {
			requireElement("[class*='sellerList___']").then((list) => handleSellerList(list, fetch.body?.itemID));
		}
	});

	const root = findElement("#item-market-root");

	const hash = getHashParameters();
	const view = hash.get("market/view");
	if (view === "category" || view === "search") {
		if (hash.has("itemID")) {
			requireElement("[class*='sellerList___']").then((list) => handleSellerList(list, parseInt(hash.get("itemID")!)));
		}

		if (!mobile || !hash.has("itemID")) {
			requireElement(".react-loading-skeleton", { invert: true })
				.then(() => requireElement("[class*='itemList___'],[class*='noItems___']"))
				.then(handleItemList);
		}
	}
	if (mobile || tablet) {
		new MutationObserver(async (mutations) => {
			const itemInfo = mutations
				.flatMap((mutation) => Array.from(mutation.addedNodes))
				.filter(isElement)
				.find((element) => element.classList.contains("item-info"));
			if (!itemInfo) return;

			const item = parseInt(itemInfo.id.match(/wai-itemInfo-([0-9]+)-0/)![1]);

			triggerCustomListener(EVENT_CHANNELS.ITEMMARKET_ITEM_DETAILS, { item, element: itemInfo });
		}).observe(root, { childList: true, subtree: true });
	}
}

function isValidEntry(list: Element) {
	return !list.className.includes("[class*='noItems___']");
}

function handleItemList(list: Element) {
	if (!isValidEntry(list)) return;

	triggerCustomListener(EVENT_CHANNELS.ITEMMARKET_CATEGORY_ITEMS, { list });
	findAllElements("[class*='itemList___'] > li", list).forEach((itemElement) => {
		const priceElement = findElement("[class*='priceAndTotal___'] span:first-child", itemElement, true);
		if (!priceElement) return;

		new MutationObserver(() => {
			triggerCustomListener(EVENT_CHANNELS.ITEMMARKET_CATEGORY_ITEMS_UPDATE, { item: itemElement });
		}).observe(priceElement, { subtree: true, characterData: true });
	});
	if (!mobile && !tablet) {
		new MutationObserver(async (mutations) => {
			const infoWrapper = mutations
				.flatMap((mutation) => Array.from(mutation.addedNodes))
				.filter(isElement)
				.find((element) => element.className.includes("itemInfoWrapper___"));
			if (!infoWrapper) return;

			await requireElement(".tornPreloader, [class*='preloaderWrapper___']", { parent: infoWrapper, invert: true });

			const item = parseInt(
				findElement<HTMLImageElement>("img", infoWrapper).src.match(/https:\/\/www\.torn\.com\/images\/items\/([0-9]+)\/.*\.png/)![1],
			);

			triggerCustomListener(EVENT_CHANNELS.ITEMMARKET_ITEM_DETAILS, { item, element: infoWrapper });
		}).observe(list, { childList: true });
	}
	new MutationObserver((mutations) => {
		mutations
			.map((mutation) => mutation.target.parentNode)
			.filter(isElement)
			.map((target) => target.closest("li"))
			.filter((li) => li !== null)
			.forEach((item) => triggerCustomListener(EVENT_CHANNELS.ITEMMARKET_CATEGORY_ITEMS_UPDATE, { item }));
	}).observe(list, { characterData: true, subtree: true });
}

function handleSellerList(list: Element, item: number) {
	if (!isValidEntry(list)) return;

	triggerCustomListener(EVENT_CHANNELS.ITEMMARKET_ITEMS, { item, list });
	new MutationObserver((mutations) => {
		const addedNodes = mutations.flatMap((mutation) => Array.from(mutation.addedNodes));
		if (addedNodes.length <= 0) return;

		triggerCustomListener(EVENT_CHANNELS.ITEMMARKET_ITEMS_UPDATE, { item, list });
	}).observe(list, { childList: true });

	if (findElement("[class*='headerButton___']", true)) {
		new MutationObserver((mutations, observer) => {
			if (
				!mutations.some((mutation) =>
					Array.from(mutation.removedNodes).some(
						(node) => isElement(node) && (node.className.includes("containerHeader___") || node.className.includes("sellerList___")),
					),
				)
			) {
				return;
			}

			observer.disconnect();
			handleItemList(findElement("[class*='itemList___']"));
		}).observe(list.parentElement!, { childList: true });
	}
}
