import { hasAPIData } from "@common/utilities/connections/api.ts";
import { isElement } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { StatsEstimate } from "./stats-estimate.ts";

const statsEstimate = new StatsEstimate("Targets", true);

let listObserver: MutationObserver | undefined;
let tableObserver: MutationObserver | undefined;

async function registerListeners() {
	listObserver = new MutationObserver((mutations) => {
		if (
			mutations.some((mutation) =>
				Array.from(mutation.addedNodes)
					.filter(isElement)
					.some((node) => node.matches("li[class*='tableRow__']")),
			)
		) {
			showEstimates();
		}
	});

	tableObserver = new MutationObserver((mutations) => {
		if (
			mutations.some((mutation) =>
				Array.from(mutation.addedNodes)
					.filter(isElement)
					.some((node) => node.tagName === "UL"),
			)
		) {
			showEstimates();
			listObserver!.observe(findElement(".tableWrapper > ul"), { childList: true });
		}
	});

	tableObserver.observe(await requireElement(".tableWrapper"), { childList: true });
	listObserver.observe(await requireElement(".tableWrapper > ul"), { childList: true });
}

async function showEstimates() {
	document.body.classList.add("tt-transparent-estimates");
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

export default class StatsEstimateTargetsFeature extends Feature {
	constructor() {
		super("Stats Estimate Targets", "targets");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.scripts.statsEstimate.global && settings.scripts.statsEstimate.targets;
	}

	override async initialise() {
		await registerListeners();
	}

	override async execute() {
		await showEstimates();
	}

	override storageKeys(): string[] {
		return ["settings.scripts.statsEstimate.global", "settings.scripts.statsEstimate.targets"];
	}
}
