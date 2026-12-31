import { getSearchParameters } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireCondition, requireElement, requireElementOptionally } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus, getUserDetails } from "@common/utilities/torn.ts";
import { noop } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";
import { isBeyondOffset } from "./bazaar-item-highlight-distance.ts";
import styles from "./bazaar-item-highlight.module.css";

export const ITEM_ID_PARAMETER = "tt-item-id";

let hasScrolled = false;

function initializeListeners() {
	addCustomListener(EVENT_CHANNELS.BAZAAR__INFINITE_SCROLL, addHighlight);
}

function isPreloaderDone() {
	const preloader = findElement("[class*='itemsContainner___'] [class*='preloader___']", true);
	if (!preloader) return true;

	let scrollContainer = preloader.parentElement;
	while (scrollContainer) {
		const { overflowY } = getComputedStyle(scrollContainer);
		if ((overflowY === "auto" || overflowY === "scroll") && scrollContainer.scrollHeight > scrollContainer.clientHeight) break;
		scrollContainer = scrollContainer.parentElement;
	}

	const viewportBottom = Math.min(scrollContainer?.getBoundingClientRect().bottom ?? window.innerHeight, window.innerHeight);
	return isBeyondOffset(preloader.getBoundingClientRect().top, viewportBottom);
}

async function addHighlight() {
	if (findElement(`.${styles.highlightItem}`, true)) return;

	const params = getSearchParameters();

	const bazaarUserId = parseInt(params.get("userId")!);
	const details = getUserDetails();
	if (!bazaarUserId || (!("error" in details) && bazaarUserId === details.id)) await requireElement(".info-msg-cont:not(.red) .msg");
	else await requireElement(".info-msg-cont .msg a[href]");

	await requireCondition(isPreloaderDone).catch(noop);

	const itemID = params.get(ITEM_ID_PARAMETER)!;

	const itemElement = await requireElementOptionally(`[class*='rowItems___'] > [class*='item___']:has(img[srcset*='/${itemID}/'])`);
	if (!itemElement) return;

	itemElement.classList.add(styles.highlightItem);

	if (!hasScrolled && settings.pages.itemmarket.bazaarItemHighlightScroll) {
		itemElement.scrollIntoView({ behavior: "smooth" });
		hasScrolled = true;
	}
}

export default class BazaarItemHighlightFeature extends Feature {
	constructor() {
		super("Bazaar Item Highlight", "item market");
	}

	override precondition() {
		return getPageStatus().access && getSearchParameters().has(ITEM_ID_PARAMETER);
	}

	override requirements() {
		return super.requirements();
	}

	override isEnabled() {
		return settings.pages.itemmarket.bazaarItemHighlight;
	}

	override initialise() {
		initializeListeners();
	}

	override async execute() {
		await addHighlight();
	}

	override storageKeys() {
		return ["settings.pages.itemmarket.bazaarItemHighlight"];
	}
}
