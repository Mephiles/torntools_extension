import { isElement } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function addListener() {
	document.addEventListener("click", async (event) => {
		if (isElement(event.target) && event.target.closest(".museum-map > .pinpoint, .museum #tabs .boxes > .box")) {
			await autoFill();
		}
	});
}

async function autoFill() {
	await requireElement("[aria-hidden*='false'] .item-amount.qty");

	const quantities: number[] = [];
	findAllElements("[aria-hidden*='false'] .item-amount.qty").forEach((qty) => quantities.push(convertToNumber(qty.textContent) || 0));
	const leastQuantity = !quantities.includes(0) ? quantities.sort((a, b) => a - b)[0] : null;
	if (!leastQuantity) return;

	const input = findElement<HTMLInputElement>("[aria-hidden*='false'] .set-description input[type*='tel']");
	if (!input.disabled) {
		input.value = leastQuantity.toString();
		input.dispatchEvent(new Event("keyup"));
	}
}

export default class MuseumAutoFillFeature extends Feature {
	constructor() {
		super("Museum Auto Fill", "museum");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.museum.autoFill;
	}

	override initialise() {
		addListener();
	}

	override async execute() {
		await autoFill();
	}

	override storageKeys() {
		return ["settings.pages.museum.autoFill"];
	}
}
