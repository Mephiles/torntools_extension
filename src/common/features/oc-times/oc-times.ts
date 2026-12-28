import "./oc-times.css";
import { isInternalFaction } from "@common/pages/factions-page.ts";
import { hasAPIData, hasOC1Data } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { formatDate, formatTime } from "@common/utilities/formatting.ts";
import { factiondata, settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.FACTION_CRIMES, showTimes);
}

function startFeature() {
	if (!findElement(".faction-crimes-wrap", true)) return;

	showTimes();
}

function showTimes() {
	let oldDate: boolean | string = false;

	for (const crime of findAllElements(".organize-wrap .crimes-list > .item-wrap")) {
		const details = findElement(".details-wrap", crime, true);
		if (!details) continue;

		const id = details.dataset.crime!;

		let text: string;
		if ("crimes" in factiondata && id in factiondata.crimes) {
			const finish = new Date(factiondata.crimes[id].time_ready * 1000);

			const date = formatDate(finish);
			if (oldDate !== date) {
				crime.insertAdjacentElement("beforebegin", elementBuilder({ type: "div", class: "tt-oc-time-date", text: date }));
				oldDate = date;
			}

			text = `${formatTime(finish)} | ${date}`;
		} else {
			text = "N/A";
		}

		findElement(".status", crime).appendChild(elementBuilder({ type: "span", class: "tt-oc-time", text }));
	}
}

export default class OCTimesFeature extends Feature {
	constructor() {
		super("OC Times", "faction");
	}

	override precondition() {
		return getPageStatus().access && isInternalFaction;
	}

	override isEnabled() {
		return settings.pages.faction.ocTimes;
	}

	override initialise() {
		initialiseListeners();
	}

	override execute() {
		startFeature();
	}

	override storageKeys() {
		return ["settings.pages.faction.ocTimes"];
	}

	override async requirements() {
		if (!hasAPIData() || !factiondata || !("crimes" in factiondata) || !factiondata.crimes) return "No API access.";
		else if (!hasOC1Data()) return "No OC 1 data.";

		return true;
	}
}
