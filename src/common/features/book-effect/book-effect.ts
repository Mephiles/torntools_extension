import "./book-effect.css";
import { BOOK_DESCRIPTIONS } from "@common/constants/torn/items.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function initialiseAddEffects() {
	addCustomListener(EVENT_CHANNELS.ITEM_ITEMS_LOADED, addEffects);
	addCustomListener(EVENT_CHANNELS.ITEM_SWITCH_TAB, addEffects);
}

function addEffects() {
	findAllElements("[data-category='Book']").forEach((book) => {
		if (findElement(".tt-book-effect", book, true)) return;

		findElement(".name-wrap .qty.t-hide", book).insertAdjacentElement(
			"afterend",
			elementBuilder({ type: "span", class: "tt-book-effect", text: ` - ${BOOK_DESCRIPTIONS[parseInt(book.dataset.item!)]}` }),
		);
	});
}

export default class BookEffectFeature extends Feature {
	constructor() {
		super("Book Effect", "items");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.items.bookEffects;
	}

	override initialise() {
		initialiseAddEffects();
	}

	override execute() {
		addEffects();
	}

	override storageKeys() {
		return ["settings.pages.items.bookEffects"];
	}
}
