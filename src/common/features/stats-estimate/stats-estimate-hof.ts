import { hasAPIData } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { addXHRListener } from "@common/utilities/dom/injecting/listeners.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { StatsEstimate } from "./stats-estimate.ts";

const statsEstimate = new StatsEstimate("HOF", true);

function registerListeners() {
	addXHRListener(async ({ detail: { page, xhr } }) => {
		if (page !== "halloffame") return;

		const params = new URLSearchParams(xhr.requestBody);
		const step = params.get("step");
		if (step !== "getListHallOfFame") return;

		const type = params.get("type");
		if (type === "battlestats" || type === "respect") return;

		await requireElement(".players-list .ajax-placeholder", { invert: true });

		showEstimates().catch(() => logger.error(`Failed to load stats estimate for the '${type}' list.`));
	});
}

async function showEstimates() {
	await requireElement("[class*='tableBody___'] > [class*='tableRow___']");

	const hofType = findElement("[class*='buttonWrapper___'][class*='selected___'] [class*='title___']").textContent.toLowerCase();
	if (["battle stats", "faction respect", "faction chains", "faction rank"].includes(hofType)) return;

	const levelIndex = Array.from(findElement("[class*='tableHead___'] [class*='tableRow___']").children).findIndex((title) => title.textContent === "level");
	if (levelIndex === -1) return;

	statsEstimate.clearQueue();
	statsEstimate.showEstimates(
		"[class*='tableBody___'] > [class*='tableRow___']",
		(row) => ({
			id: parseInt(findElement<HTMLAnchorElement>("a[href*='profiles.php']", row).href.match(/(?<=XID=).*/)![0]),
			level: parseInt(findElement(`td:nth-child(${levelIndex + 1})`, row).textContent),
		}),
		{
			generator: () => {
				const field = elementBuilder({ type: "div", class: "tt-stats-estimate" });

				return {
					field,
					section: elementBuilder({
						type: "tr",
						children: [elementBuilder({ type: "td", attributes: { colspan: 5 }, children: [field] })],
					}),
				};
			},
		},
	);
}

export default class StatsEstimateHOFFeature extends Feature {
	constructor() {
		super("Stats Estimate HOF", "halloffame");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.scripts.statsEstimate.global && settings.scripts.statsEstimate.hof;
	}

	override initialise() {
		registerListeners();
	}

	override async execute() {
		await showEstimates();
	}

	override storageKeys(): string[] {
		return ["settings.scripts.statsEstimate.global", "settings.scripts.statsEstimate.hof"];
	}
}
