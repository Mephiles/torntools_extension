import { isDestroyed, isInternalFaction } from "@common/pages/factions-page.ts";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { getHashParameters, isElement } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { StatsEstimate } from "./stats-estimate.ts";

const statsEstimate = new StatsEstimate("Faction Wars", true);

let observer: MutationObserver | undefined;

function registerListeners() {
	if (isInternalFaction) {
		addCustomListener(EVENT_CHANNELS.FACTION_MAIN, observeWars);
	}
}

async function startFeature() {
	if (isInternalFaction && getHashParameters().has("tab")) return;
	if (!isInternalFaction && (await isDestroyed())) return;

	observeWars();
}

function observeWars() {
	if (observer) observer.disconnect();

	if (location.hash.includes("/war/") && !location.hash.includes("/war/rank")) {
		requireElement(".f-war-list > .descriptions").then(observeDescription);
	}

	requireElement("ul.f-war-list").then((warList) => {
		observer = new MutationObserver((mutations) => {
			if (
				!mutations.some((mutation) =>
					Array.from(mutation.addedNodes).some(
						(node) => isElement(node) && node.classList.contains("descriptions") && findElement(".enemy-faction", node, true),
					),
				)
			)
				return;

			observeDescription();
		});
		observer.observe(warList, { childList: true });
	});
}

function observeDescription() {
	showEstimates();

	requireElement(".faction-war .members-list").then((membersList) => {
		new MutationObserver((mutations) => {
			let shouldEstimate = false;

			for (const mutation of mutations) {
				for (const node of mutation.removedNodes) {
					if (!isElement(node) || !node.classList?.contains("tt-estimated")) continue;

					node.classList.remove("tt-estimated");
					(mutation.nextSibling as Element)?.remove();
				}

				for (const node of mutation.addedNodes) {
					if (!isElement(node) || (!node.classList?.contains("your") && !node.classList?.contains("enemy"))) continue;

					shouldEstimate = true;
					break;
				}
			}

			if (shouldEstimate) showEstimates();
		}).observe(membersList, { childList: true });
	});
}

function showEstimates() {
	requireElement(".faction-war .members-list").then(() => {
		statsEstimate.clearQueue();
		statsEstimate.showEstimates(".faction-war .members-list > li.enemy, .faction-war .members-list > li.your", (row) => {
			const anchorMatch = findElement<HTMLAnchorElement>(".user.name, [class*='honorWrap___']", row).href.match(/.*XID=(?<id>\d+)/);

			return {
				id: parseInt(anchorMatch!.groups!.id!),
				level: parseInt(findElement(".level", row).textContent.trim()),
			};
		});
	});
}

export default class StatsEstimateFactionWarsFeature extends Feature {
	constructor() {
		super("Stats Estimate Faction Wars", "faction");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.scripts.statsEstimate.global && settings.scripts.statsEstimate.wars;
	}

	override initialise() {
		registerListeners();
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys(): string[] {
		return ["settings.scripts.statsEstimate.global", "settings.scripts.statsEstimate.wars"];
	}
}
