import { isInternalFaction } from "@common/pages/factions-page.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function addListener() {
	addCustomListener(EVENT_CHANNELS.FACTION_UPGRADE_INFO, showRequiredRespect);
}

async function showRequiredRespect() {
	await requireElement("#faction-upgrades #stu-confirmation div[role] > :nth-child(3)");

	const availableRespect = parseInt(
		findElement("#faction-upgrades .skill-tree .residue-respect")
			.textContent.replaceAll(/[\n, ]/g, "")
			.trim(),
	);
	const requiredNode = findElement("#faction-upgrades #stu-confirmation div[role] .required .text", true);
	if (!requiredNode || requiredNode.textContent.includes("Challenge:")) return;

	let diff: number;
	if (requiredNode.parentElement!.classList.contains("completed")) {
		diff = 0;
	} else {
		const upgradeRespect = parseInt(requiredNode.textContent.replaceAll(/.*Requires: |.*Assigned: | respect.*|,/g, ""));
		diff = upgradeRespect - availableRespect;
		if (diff < 0) diff = 0;
	}
	requiredNode.parentElement!.classList.add("tt-modified");
	requiredNode.textContent += ` (${formatNumber(diff)} needed to go)`;
}

export default class UpgradeRequiredRespectFeature extends Feature {
	constructor() {
		super("Upgrade Required Respect", "faction");
	}

	override precondition() {
		return getPageStatus().access && isInternalFaction;
	}

	override isEnabled() {
		return settings.pages.faction.upgradeRequiredRespect;
	}

	override storageKeys(): string[] {
		return ["settings.pages.faction.upgradeRequiredRespect"];
	}

	override initialise() {
		addListener();
	}

	override async reload() {
		await showRequiredRespect();
	}
}
