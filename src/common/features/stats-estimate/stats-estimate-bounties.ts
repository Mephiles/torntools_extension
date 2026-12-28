import { hasAPIData } from "@common/utilities/connections/api.ts";
import { getHashParameters } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { StatsEstimate } from "./stats-estimate.ts";

const statsEstimate = new StatsEstimate("Bounties", true);

function registerListeners() {
	addCustomListener(EVENT_CHANNELS.SWITCH_PAGE, async () => {
		if (settings.pages.bounties.filter) return;

		await showEstimates();
	});
	addCustomListener(EVENT_CHANNELS.FILTER_APPLIED, showEstimates);
}

async function startFeature() {
	if (settings.pages.bounties.filter) {
		const list = findElement(".bounties-list", true);
		if (!list?.classList.contains("tt-filtered")) return;
	}

	await showEstimates();
}

async function showEstimates() {
	await requireElement(".bounties-list");

	const startParam = parseInt(getHashParameters().get("start")!) || 0;
	const start = parseInt(getHashParameters(findElement<HTMLAnchorElement>(".claim a").href.split("#!")[1] ?? "").get("start")!) || 0;
	if (start !== startParam) return;

	statsEstimate.clearQueue();
	statsEstimate.showEstimates(
		".bounties-list > li[data-id]",
		(row) => ({
			id: parseInt(findElement<HTMLAnchorElement>(".target a", row).href.match(/(\d+)/g)?.at(-1) ?? ""),
			level: parseInt(findElement(".level", row).textContent.replaceAll("\n", "").split(":").at(-1)!.trim()),
		}),
		{ hasFilter: true },
	);
}

export default class StatsEstimateBountiesFeature extends Feature {
	constructor() {
		super("Stats Estimate Bounties", "bounties");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.scripts.statsEstimate.global && settings.scripts.statsEstimate.bounties;
	}

	override initialise() {
		registerListeners();
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys(): string[] {
		return ["settings.scripts.statsEstimate.global", "settings.scripts.statsEstimate.bounties"];
	}
}
