import { hasAPIData } from "@common/utilities/connections/api.ts";
import { isElement } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { StatsEstimate } from "./stats-estimate.ts";

const statsEstimate = new StatsEstimate("Enemies", true);

async function registerListeners() {
	const listObserver = new MutationObserver((mutations) => {
		if (mutations.some((mutation) => Array.from(mutation.addedNodes).some((node) => isElement(node) && node.matches("li[class*='tableRow__']")))) {
			showEstimates();
		}
	});

	const tableObserver = new MutationObserver((mutations) => {
		if (mutations.some((mutation) => Array.from(mutation.addedNodes).some((node) => isElement(node) && node.tagName === "UL"))) {
			showEstimates();
			listObserver.observe(findElement(".tableWrapper > ul"), { childList: true });
		}
	});

	tableObserver.observe(await requireElement(".tableWrapper"), { childList: true });
	listObserver.observe(await requireElement(".tableWrapper > ul"), { childList: true });
}

async function showEstimates() {
	await requireElement(".tableWrapper ul > li");

	statsEstimate.clearQueue();
	statsEstimate.showEstimates(
		".tableWrapper ul > li",
		(row) => ({
			id: parseInt(findElement<HTMLAnchorElement>("[class*='userInfoBox__'] a[href*='profiles.php']", row).href.match(/(?<=XID=).*/)![0]),
			level: convertToNumber(findElement("[class*='level__']", row).textContent),
		}),
		{ hasFilter: true },
	);
}

export default class StatsEstimateEnemiesFeature extends Feature {
	constructor() {
		super("Stats Estimate Enemies", "enemies");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.scripts.statsEstimate.global && settings.scripts.statsEstimate.enemies;
	}

	override async initialise() {
		await registerListeners();
	}

	override async execute() {
		await showEstimates();
	}

	override storageKeys(): string[] {
		return ["settings.scripts.statsEstimate.global", "settings.scripts.statsEstimate.enemies"];
	}
}
