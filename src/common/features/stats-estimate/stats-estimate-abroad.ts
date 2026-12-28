import { hasAPIData } from "@common/utilities/connections/api.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus, isAbroad } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { StatsEstimate } from "./stats-estimate.ts";

const statsEstimate = new StatsEstimate("Abroad People", true);
let triggerFilter: number | undefined;

function registerListeners() {
	addCustomListener(EVENT_CHANNELS.FILTER_APPLIED, () => {
		if (triggerFilter) clearTimeout(triggerFilter);
		triggerFilter = setTimeout(showEstimates, 500);
	});
}

async function startFeature() {
	if (settings.pages.travel.peopleFilter) {
		const list = findElement(".user-info-list-wrap", true);
		if (!list) return;
	}

	await showEstimates();
}

async function showEstimates() {
	await requireElement(".users-list");

	statsEstimate.clearQueue();
	statsEstimate.showEstimates(
		".users-list > li",
		(row) => ({
			id: parseInt(findElement<HTMLAnchorElement>(".user.name[href*='profiles.php']", row).href.match(/(?<=XID=).*/)![0]),
			level: parseInt(findElement(".level", row).textContent),
		}),
		{ hasFilter: true },
	);
}

export default class StatsEstimateAbroadFeature extends Feature {
	constructor() {
		super("Stats Estimate Abroad", "travel");
	}

	override precondition() {
		return getPageStatus().access && isAbroad();
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.scripts.statsEstimate.global && settings.scripts.statsEstimate.abroad;
	}

	override initialise() {
		registerListeners();
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys() {
		return ["settings.scripts.statsEstimate.global", "settings.scripts.statsEstimate.abroad"];
	}
}
