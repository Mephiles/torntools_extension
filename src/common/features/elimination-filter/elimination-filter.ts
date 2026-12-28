import { hasAPIData } from "@common/utilities/connections/api.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { createFilter, presetSection, sliderSection } from "@common/utilities/dom/filters.ts";
import type { FilterController, SliderRange } from "@common/utilities/dom/filters.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { filters, settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { objectsEquals } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

let filter: FilterController | undefined;
let filterSetupComplete = false;

interface EliminationFilterState {
	enabled: boolean;
	activity: string[];
	level: SliderRange;
	ffScore: { min: number; max: number } | undefined;
}

async function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.ELIMINATION__TEAM, addFilterContainer);
	addCustomListener(EVENT_CHANNELS.ELIMINATION__TEAM_TABLE_CHANGE, async () => {
		if (!filterSetupComplete) return;

		await filter?.run();
	});
	addCustomListener(EVENT_CHANNELS.FF_SCOUTER_GAUGE, async () => {
		if (!filterSetupComplete) return;

		await filter?.runScoped({ sections: ["ffScore"] });
	});
}

async function addFilterContainer() {
	filter?.dispose();

	filter = createFilter<EliminationFilterState>({
		rowSelector: "[class*='teamRow___']",
		container: { title: "Elimination Filter", class: ["mt10", "mb10"], nextElement: await requireElement("[class*='filterContainer___']"), compact: true },
		statisticsLabel: "members",
		enabled: filters.elimination.enabled,
		sections: [
			presetSection({ preset: "activity", defaults: filters.elimination.activity }),
			sliderSection({
				key: "level",
				title: "Level Filter",
				config: { min: 1, max: 100, step: 1 },
				defaults: { low: filters.elimination.levelStart, high: filters.elimination.levelEnd },
				formatCounter: (r) => `Level ${r.start} - ${r.end}`,
				test: (row, range) => {
					const level = convertToNumber(findElement("[class*='level__']", row).textContent);

					if (range.start && level < range.start) return false;
					if (range.end !== 100 && level > range.end) return false;

					return true;
				},
			}),
			presetSection({
				preset: "ff-score",
				defaults: {
					min: filters.elimination.ffScoreMin,
					max: filters.elimination.ffScoreMax,
				},
				enabled: () => settings.scripts.ffScouter.gauge && settings.external.ffScouter && hasAPIData(),
			}),
		],
		onStateChange: async (state) => {
			const next = {
				enabled: state.enabled,
				activity: state.activity,
				levelStart: state.level.start,
				levelEnd: state.level.end,
				ffScoreMax: state.ffScore?.max ?? filters.elimination.ffScoreMax,
				ffScoreMin: state.ffScore?.min ?? filters.elimination.ffScoreMin,
			};

			if (objectsEquals(filters.elimination, next)) return;

			await ttStorage.change({ filters: { elimination: next } });
			triggerCustomListener(EVENT_CHANNELS.FILTER_APPLIED, { filter: "Elimination Filter" });
		},
		preserveHeight: true,
	});

	await filter.run();
	filterSetupComplete = true;
}

export default class EliminationFilterFeature extends Feature {
	constructor() {
		super("Elimination Filter", "competition");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.elimination.filter;
	}

	override async initialise() {
		await initialiseListeners();
	}

	override async execute() {
		if (location.hash.includes("team/")) {
			await addFilterContainer();
		}
	}

	override storageKeys() {
		return ["settings.pages.elimination.filter"];
	}
}
