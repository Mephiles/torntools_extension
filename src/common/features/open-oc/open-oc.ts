import { isInternalFaction } from "@common/pages/factions-page.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.FACTION_CRIMES, openCrimes);
}

async function startFeature() {
	if (!findElement(".faction-crimes-wrap", true)) return;

	await openCrimes();
}

async function openCrimes() {
	for (const crime of findAllElements(".organize-wrap .crimes-list > li")) {
		const status = findElement(".status .bold", crime, true);
		if (status?.textContent.trim() !== "Ready") continue;

		const allReady = findAllElements(".details-list > li:not(:first-child) .stat", crime).every((row) => row.textContent === "Okay");
		if (allReady) crime.classList.add("active");
	}
}

export default class OpenOCFeature extends Feature {
	constructor() {
		super("Open OC", "faction");
	}

	override precondition() {
		return getPageStatus().access && isInternalFaction;
	}

	override isEnabled() {
		return settings.pages.faction.openOc;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys() {
		return ["settings.pages.faction.openOc"];
	}
}
