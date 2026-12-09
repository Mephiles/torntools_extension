import { getFactionSubpage, isInternalFaction, readFactionDetails } from "@common/pages/factions-page";
import { elementBuilder } from "@common/utilities/dom/dom";
import { findElement } from "@common/utilities/dom/find-elements";
import { requireElement } from "@common/utilities/dom/requires";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events";
import { settings } from "@common/utilities/storage/database";
import { getPageStatus } from "@common/utils/functions/torn";
import { Feature } from "@features/feature";

function initialise() {
	if (isInternalFaction) {
		addCustomListener(EVENT_CHANNELS.FACTION_INFO, addID);
	}
}

async function addID() {
	if (isInternalFaction && getFactionSubpage() !== "info") return;
	if (findElement("#tt-faction-id", true)) return;

	const container = await requireElement(".faction-info-wrap > .title-black, .faction-name");

	const details = await readFactionDetails();
	if (!details) throw new Error("Faction ID could not be found.");

	if (findElement("#tt-faction-id", true)) return;

	container.appendChild(elementBuilder({ type: "span", text: ` [${details.id}]`, id: "tt-faction-id" }));
}

export default class FactionIDFeature extends Feature {
	constructor() {
		super("Faction ID", "faction");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.faction.idBesideFactionName;
	}

	override initialise() {
		initialise();
	}

	override async execute() {
		await addID();
	}

	override storageKeys() {
		return ["settings.pages.faction.idBesideFactionName"];
	}
}
