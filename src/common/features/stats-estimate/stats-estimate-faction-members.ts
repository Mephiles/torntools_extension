import { getFactionSubpage, isDestroyed, isInternalFaction } from "@common/pages/factions-page.ts";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus, getUsername } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { StatsEstimate } from "./stats-estimate.ts";

const statsEstimate = new StatsEstimate("Faction Members", true);

function registerListeners() {
	if (isInternalFaction) {
		addCustomListener(EVENT_CHANNELS.FACTION_INFO, async () => {
			if (settings.pages.faction.memberFilter) return;

			await showEstimates();
		});
	}

	addCustomListener(EVENT_CHANNELS.FILTER_APPLIED, async ({ filter }) => {
		if (filter !== "Faction Member Filter") return;

		await showEstimates();
	});
	addCustomListener(EVENT_CHANNELS.FACTION_NATIVE_FILTER, async () => {
		removeEstimates();
		await showEstimates();
	});
	addCustomListener(EVENT_CHANNELS.FACTION_NATIVE_SORT, async () => {
		removeEstimates();
		await showEstimates();
	});
}

async function startFeature(forced: boolean) {
	if (isInternalFaction && getFactionSubpage() !== "info") return;
	if (settings.pages.faction.memberFilter && !forced) return;
	if (!isInternalFaction && (await isDestroyed())) return;

	await showEstimates();
}

async function showEstimates() {
	await requireElement(".faction-info-wrap .table-body");

	statsEstimate.clearQueue();
	statsEstimate.showEstimates(
		".faction-info-wrap .table-body > .table-row",
		(row) => {
			// Don't show this for fallen players.
			if (findElement(".icons li[id*='icon77___']", row, true)) return null;

			return {
				id: getUsername(row).id,
				level: parseInt(findElement(".lvl", row).textContent.trim()),
			};
		},
		{
			hasFilter: true,
			placement: (row) =>
				row.nextElementSibling?.classList.contains("tt-last-action") || row.nextElementSibling?.classList.contains("tt-member-info")
					? (row.nextElementSibling as HTMLElement)
					: row,
		},
	);
}

function removeEstimates() {
	statsEstimate.clearQueue();
	findAllElements(".tt-stats-estimate").forEach((estimate) => estimate.remove());
	findAllElements(".tt-estimated").forEach((row) => row.classList.remove("tt-estimated"));
}

export default class StatsEstimateFactionMembersFeature extends Feature {
	constructor() {
		super("Stats Estimate Faction Members", "faction");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.scripts.statsEstimate.global && settings.scripts.statsEstimate.factions;
	}

	override initialise() {
		registerListeners();
	}

	override async execute() {
		await startFeature(false);
	}

	override storageKeys(): string[] {
		return ["settings.scripts.statsEstimate.global", "settings.scripts.statsEstimate.factions"];
	}
}
