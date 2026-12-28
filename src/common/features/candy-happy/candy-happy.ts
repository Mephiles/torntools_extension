import "./candy-happy.css";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { ITEM_RESOLVER } from "@common/utilities/context.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { getPageStatus, isEventActive, TORN_EVENTS } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function initialiseAddGains() {
	addCustomListener(EVENT_CHANNELS.ITEM_ITEMS_LOADED, addGains);
	addCustomListener(EVENT_CHANNELS.ITEM_SWITCH_TAB, addGains);
}

function addGains() {
	const factionPerk = parseInt(userdata.perks.faction.filter((x) => /candy/i.test(x)).map((x) => x.replaceAll(/\D+/g, ""))[0]);
	const companyPerk = parseInt(userdata.perks.job.filter((x) => /consumable boost/i.test(x)).map((x) => x.replaceAll(/\D+/g, ""))[0]);
	findAllElements("[data-category='Candy']").forEach((candy) => {
		if (findElement(".tt-candy-gains", candy, true)) return;

		const item = ITEM_RESOLVER.getStaticItem(parseInt(candy.dataset.item!));
		if (!item) return;

		// noinspection DuplicatedCode
		const baseHappy = parseInt(
			item
				.effect!.split(" ")
				.map((x) => parseInt(x))
				.find((x) => !Number.isNaN(x))!
				.toString(),
		);
		let totalHappy = baseHappy;
		if (!Number.isNaN(factionPerk)) totalHappy += (factionPerk / 100) * baseHappy;
		if (!Number.isNaN(companyPerk)) totalHappy += (companyPerk / 100) * baseHappy;

		if (isEventActive(TORN_EVENTS.WORLD_DIABETES_DAY, true)) {
			totalHappy *= 3;
		}

		findElement(".name-wrap", candy).insertAdjacentElement("beforeend", elementBuilder({ type: "span", class: "tt-candy-gains", text: `${totalHappy}H` }));
	});
}

export default class CandyHappyFeature extends Feature {
	constructor() {
		super("Candy Happy", "items");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.items.candyHappyGains;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";

		return true;
	}

	override initialise() {
		initialiseAddGains();
	}

	override execute() {
		addGains();
	}

	override storageKeys() {
		return ["settings.pages.items.candyHappyGains"];
	}
}
