import { getFactionSubpage, isDestroyed, isInternalFaction } from "@common/pages/factions-page.ts";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { isElement } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { StatsEstimate } from "./stats-estimate.ts";

const statsEstimate = new StatsEstimate("Faction Ranked Wars", true);

let observer: MutationObserver | undefined;

function registerListeners() {
	if (isInternalFaction) {
		addCustomListener(EVENT_CHANNELS.FACTION_MAIN, observeWars);
	}
}

async function startFeature() {
	if (isInternalFaction && getFactionSubpage() !== "main") return;
	if (!isInternalFaction && (await isDestroyed())) return;

	observeWars();
}

function observeWars() {
	if (observer) observer.disconnect();

	if (location.hash.includes("/war/rank")) requireElement(".f-war-list > .descriptions").then(() => showEstimates());

	requireElement("ul.f-war-list").then(() => {
		observer = new MutationObserver((mutations) => {
			if (!mutations.some((mutation) => Array.from(mutation.addedNodes).some((node) => isElement(node) && node.classList.contains("descriptions"))))
				return;

			showEstimates();
		});
		observer.observe(findElement("ul.f-war-list"), { childList: true });
	});
}

function showEstimates() {
	const list = findElement(".f-war-list:has([class*='warListItem___'][class*='active___'] [class*='rankBox'])", true);
	if (!list) return;

	requireElement(".faction-war .members-list").then(() => {
		statsEstimate.clearQueue();
		statsEstimate.showEstimates(
			".faction-war .members-list > li.enemy, .faction-war .members-list > li.your",
			(row) => {
				return {
					id: parseInt(findElement<HTMLAnchorElement>("[class*='honorWrap__'] > a", row).href.split("XID=")[1]),
					level: parseInt(findElement(".level", row).textContent.trim()),
				};
			},
			{
				hasFilter: true,
				placement: (row) => findElement(".clear", row, true) ?? row,
			},
		);
	});
}

export default class StatsEstimateFactionRankedWarsFeature extends Feature {
	constructor() {
		super("Stats Estimate Faction Ranked Wars", "faction");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.scripts.statsEstimate.global && settings.scripts.statsEstimate.rankedWars;
	}

	override initialise() {
		registerListeners();
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys(): string[] {
		return ["settings.scripts.statsEstimate.global", "settings.scripts.statsEstimate.rankedWars"];
	}
}
