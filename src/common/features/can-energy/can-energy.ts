import "./can-energy.css";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { ITEM_RESOLVER } from "@common/utilities/context.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { getPageStatus, isEventActive, TORN_EVENTS } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function initialiseAddEGains() {
	addCustomListener(EVENT_CHANNELS.ITEM_ITEMS_LOADED, addEnergyGains);
	addCustomListener(EVENT_CHANNELS.ITEM_SWITCH_TAB, addEnergyGains);
}

function addEnergyGains() {
	const totalPerkMultiplier = Array.of(...userdata.perks.faction, ...userdata.perks.job, ...userdata.perks.book)
		.filter((x) => /energy drinks/i.test(x) || /consumable gain/i.test(x))
		.map((x) => x.replaceAll(/\D+/g, ""))
		.map((x) => 1 + parseInt(x) / 100)
		.reduce((totalMultiplier, perkMultiplier) => totalMultiplier * perkMultiplier, 1);

	findAllElements("[data-category='Energy Drink']").forEach((eCanElement) => {
		if (findElement(".tt-e-gains", eCanElement, true)) return;

		const item = ITEM_RESOLVER.getStaticItem(parseInt(eCanElement.dataset.item!));
		if (!item) return;

		const baseEnergy = parseInt(
			item
				.effect!.split(" ")
				.map((x) => parseInt(x))
				.find((x) => !Number.isNaN(x))!
				.toString(),
		);
		let totalEnergy = Math.round(baseEnergy * totalPerkMultiplier);
		// Apply the doubling effect of the energy can event here. It only applies the doubling after the initial perk multiplier + rounding.
		if (isEventActive(TORN_EVENTS.CAFFEINE_CON, true)) {
			totalEnergy *= 2;
		}

		findElement(".name-wrap", eCanElement).insertAdjacentElement(
			"beforeend",
			elementBuilder({ type: "span", class: "tt-e-gains", text: `${totalEnergy}E` }),
		);
	});
}

export default class CanEnergyFeature extends Feature {
	constructor() {
		super("Can Energy", "items");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.items.canGains;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";

		return true;
	}

	override initialise() {
		initialiseAddEGains();
	}

	override execute() {
		addEnergyGains();
	}

	override storageKeys() {
		return ["settings.pages.items.canGains"];
	}
}
