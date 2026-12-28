import "./energy-warning.css";
import { isInternalFaction } from "@common/pages/factions-page.ts";
import { elementBuilder, isElement } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElementOptionally } from "@common/utilities/dom/requires.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getItemEnergy, getPage, getPageStatus, getUserBar } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function initialiseListener() {
	document.addEventListener("click", async (event) => {
		if (!isElement(event.target)) return;

		const factionPage = getPage() === "factions";
		let item: HTMLElement | null;
		if (factionPage) item = event.target.closest("li");
		else item = event.target.closest("li[data-category]");

		if (item) await addWarning(item);
	});
}

async function addWarning(item: HTMLElement) {
	findAllElements(".tt-energy-warning", item).forEach((x) => x.remove());

	if (getPage() === "factions" && item.classList.contains("ui-state-default")) {
		return;
	}

	const message = await requireElementOptionally(".confirm-wrap, .use-act", { parent: item });
	if (!message) return;

	const factionPage = getPage() === "factions";
	const received = getItemEnergy(parseInt(factionPage ? findElement(".img-wrap", item).dataset.itemid! : item.dataset.item!));
	if (!received) return;

	const [current] = getUserBar("energy");
	if (received + current <= 1000) return;

	const warning = elementBuilder({
		type: "div",
		class: "tt-energy-warning",
		text: "Warning! Using this item increases your energy to over 1000!",
	});

	if (factionPage) findElement(".confirm", message).insertAdjacentElement("afterend", warning);
	else findElement(".act #wai-action-desc", message).appendChild(warning);

	findElement("a.next-act", message).addEventListener("click", clickListener, { capture: true, once: true });
}

function clickListener(event: MouseEvent) {
	if (!confirm("Are you sure to use this item ? It will get you to more than 1000E.")) {
		event.stopPropagation();
		event.stopImmediatePropagation();
	}
}

export default class EnergyWarningFeature extends Feature {
	constructor() {
		super("Energy Warning", "items");
	}

	override precondition() {
		return getPageStatus().access && (getPage() !== "factions" || isInternalFaction);
	}

	override isEnabled() {
		return settings.pages.items.energyWarning;
	}

	override initialise() {
		initialiseListener();
	}

	override storageKeys() {
		return ["settings.pages.items.energyWarning"];
	}
}
