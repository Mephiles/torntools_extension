import { isHTMLElement } from "@common/utilities/dom/dom.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function hideMessage() {
	const tooManyItemsWarning = document.evaluate(
		"//*[contains(@class, 'info-msg-cont')][.//*[contains(text(), 'recommend you reduce the number of items')]]",
		document,
		null,
		XPathResult.FIRST_ORDERED_NODE_TYPE,
		null,
	).singleNodeValue;
	if (!tooManyItemsWarning || !isHTMLElement(tooManyItemsWarning)) return;

	const delimiter = tooManyItemsWarning.previousElementSibling as HTMLElement;

	tooManyItemsWarning.dataset.type = "too-many-items-warning";
	tooManyItemsWarning.classList.add("tt-hidden");
	delimiter.dataset.type = "too-many-items-warning";
	delimiter.classList.add("tt-hidden");
}

export default class HideTooManyItemsWarningFeature extends Feature {
	constructor() {
		super("Hide Too Many Items Warning", "items");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.items.hideTooManyItemsWarning;
	}

	override execute() {
		hideMessage();
	}

	override storageKeys() {
		return ["settings.pages.items.hideTooManyItemsWarning"];
	}
}
