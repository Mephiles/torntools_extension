import { isInternalFaction } from "@common/pages/factions-page.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { applyPlural } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { createMessageBox, getPageStatus } from "@common/utilities/torn.ts";
import { noop } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.FACTION_CRIMES, showAvailable);
}

function startFeature() {
	if (!findElement(".faction-crimes-wrap", true)) return;

	showAvailable();
}

function showAvailable() {
	if (findElement("div.plans-list.p10", true)) {
		displayAvailable(0).then(noop);
	} else {
		const list = findElement("ul.plans-list", true);
		if (!list) {
			displayAvailable(-1).then(noop);
			return;
		}
		const members = findAllElements(".item", list).length;

		displayAvailable(members).then(noop);
	}

	async function displayAvailable(amount: number) {
		if (findElement("[class*='buttonsContainer___']", true)) return;

		const crimes = findElement("#faction-crimes");

		let message: string;
		if (amount === -1) {
			message = "You don't have OC permissions.";
		} else {
			message = `${amount} member${applyPlural(amount)} available for OCs.`;
		}

		crimes.insertBefore(createMessageBox(message, { class: "tt-available-players" }), crimes.firstElementChild);
	}
}

export default class OCAvailablePlayersFeature extends Feature {
	constructor() {
		super("OC Available Players", "faction");
	}

	override precondition() {
		return getPageStatus().access && isInternalFaction;
	}

	override isEnabled() {
		return settings.pages.faction.availablePlayers;
	}

	override initialise() {
		initialiseListeners();
	}

	override execute() {
		startFeature();
	}

	override storageKeys() {
		return ["settings.pages.faction.availablePlayers"];
	}
}
