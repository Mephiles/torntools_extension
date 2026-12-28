import { isInternalFaction } from "@common/pages/factions-page.ts";
import { hasAPIData, hasOC1Data } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { dropDecimals } from "@common/utilities/formatting.ts";
import { factiondata, settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.FACTION_CRIMES, showLastAction);
}

function startFeature() {
	if (!findElement(".faction-crimes-wrap", true)) return;

	showLastAction();
}

function showLastAction() {
	if (factiondata.access !== "full_access") return;

	const nowDate = Date.now();

	for (const row of findAllElements(".organize-wrap .crimes-list .details-list > li:not(:first-child) > ul")) {
		const id = Number(new URL(findElement<HTMLAnchorElement>(".member a", row).href).searchParams.get("XID"));
		const member = factiondata.members.find((m) => m.id === id);

		let relative: string, hours: number | string;
		if (member) {
			relative = member.last_action.relative;
			hours = dropDecimals((nowDate - member.last_action.timestamp * 1000) / TO_MILLIS.HOURS);
		} else {
			relative = "N/A";
			hours = "N/A";
		}

		row.insertAdjacentElement(
			"afterend",
			elementBuilder({ type: "div", class: "tt-oc-last-action", text: `Last action: ${relative}`, dataset: { hours } }),
		);
	}
}

export default class OCLastActionFeature extends Feature {
	constructor() {
		super("OC Last Action", "faction");
	}

	override precondition() {
		return getPageStatus().access && isInternalFaction;
	}

	override isEnabled() {
		return settings.pages.faction.ocLastAction;
	}

	override initialise() {
		initialiseListeners();
	}

	override execute() {
		startFeature();
	}

	override storageKeys() {
		return ["settings.pages.faction.ocLastAction"];
	}

	override async requirements() {
		if (!hasAPIData() || !factiondata || !("members" in factiondata)) return "No API access.";
		else if (!hasOC1Data()) return "No OC 1 data.";

		return true;
	}
}
