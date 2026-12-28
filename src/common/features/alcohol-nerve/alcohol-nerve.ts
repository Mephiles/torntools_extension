import "./alcohol-nerve.css";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { ITEM_RESOLVER } from "@common/utilities/context.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { getPageStatus, isEventActive, TORN_EVENTS } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function initialiseAddGains() {
	addCustomListener(EVENT_CHANNELS.ITEM_ITEMS_LOADED, addNerveGains);
	addCustomListener(EVENT_CHANNELS.ITEM_SWITCH_TAB, addNerveGains);
}

function addNerveGains() {
	const factionPerk = parseInt(userdata.perks.faction.filter((x) => /alcohol/i.test(x)).map((x) => x.replaceAll(/\D+/g, ""))[0]);
	const companyPerk = parseInt(
		userdata.perks.job.filter((x) => /alcohol boost|consumable boost|gain from alcohol/i.test(x)).map((x) => x.replaceAll(/\D+/g, ""))[0],
	);

	findAllElements("[data-category='Alcohol']").forEach((alcoholicDrink) => {
		if (findElement(".tt-alcohol-gains", alcoholicDrink, true)) return;

		const id = parseInt(alcoholicDrink.dataset.item!);
		const item = ITEM_RESOLVER.getStaticItem(id);
		if (!item?.effect) return;

		let totalNerve = parseInt(
			item
				.effect!.split(" ")
				.map((x) => parseInt(x))
				.find((x) => !Number.isNaN(x))!
				.toString(),
		);
		if (!Number.isNaN(factionPerk)) totalNerve *= 1 + factionPerk / 100;
		if (!Number.isNaN(companyPerk)) totalNerve *= 1 + companyPerk / 100;

		if (isEventActive(TORN_EVENTS.ST_PATRICKS_DAY, true)) {
			totalNerve *= 2;
		}
		if (isEventActive(TORN_EVENTS.INTERNATIONAL_BEER_DAY, true) && [180, 816].includes(id)) {
			totalNerve *= 5;
		}

		const maxNerve = Math.ceil(totalNerve);
		const minNerve = Math.floor(totalNerve);

		const nerveRange = maxNerve === minNerve ? maxNerve : `${minNerve} - ${maxNerve}`;
		findElement(".name-wrap", alcoholicDrink).insertAdjacentElement(
			"beforeend",
			elementBuilder({ type: "span", class: "tt-alcohol-gains", text: `${nerveRange} N` }),
		);
	});
}

export default class AlcoholNerveFeature extends Feature {
	constructor() {
		super("Alcohol Nerve", "items");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.items.nerveGains;
	}

	override initialise() {
		initialiseAddGains();
	}

	override async execute() {
		addNerveGains();
	}

	override storageKeys() {
		return ["settings.pages.items.nerveGains"];
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";
		return true;
	}
}
