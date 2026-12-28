import "./enemy-filter.css";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { isElement } from "@common/utilities/dom/dom.ts";
import { createFilter, presetSection, sliderSection } from "@common/utilities/dom/filters.ts";
import type { FilterController, SliderRange } from "@common/utilities/dom/filters.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { filters, settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

let filter: FilterController | undefined;
let filterSetupComplete = false;
let listObserver: MutationObserver;
let tableObserver: MutationObserver;

interface EnemyFilterState {
	enabled: boolean;
	activity: string[];
	level: SliderRange;
	estimates: string[];
	ffScore: { min: number; max: number } | undefined;
}

async function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.STATS_ESTIMATED, ({ row }) => filter?.runScoped({ rows: [row], sections: ["statsEstimates"] }));
	addCustomListener(EVENT_CHANNELS.FF_SCOUTER_GAUGE, () => filter?.runScoped({ sections: ["ffScore"] }));

	listObserver = new MutationObserver((mutations) => {
		if (mutations.some((m) => Array.from(m.addedNodes).some((n) => isElement(n) && n.matches("li[class*='tableRow__']"))) && filterSetupComplete) {
			void filter?.run();
		}
	});
	tableObserver = new MutationObserver((mutations) => {
		if (mutations.some((m) => Array.from(m.addedNodes).some((n) => isElement(n) && n.tagName === "UL")) && filterSetupComplete) {
			void filter?.run();
			listObserver.observe(findElement(".tableWrapper > ul"), { childList: true });
		}
	});
	tableObserver.observe(await requireElement(".tableWrapper"), { childList: true });
	listObserver.observe(await requireElement(".tableWrapper > ul"), { childList: true });
}

async function addFilterContainer() {
	filter?.dispose();

	filter = createFilter<EnemyFilterState>({
		rowSelector: ".tableWrapper ul > li",
		container: {
			title: "Enemy Filter",
			class: "mt10",
			nextElement: await requireElement(".wrapper[role='alert']"),
			compact: true,
		},
		statisticsLabel: "enemies",
		enabled: filters.enemies.enabled,
		sections: [
			presetSection({ preset: "activity", defaults: filters.enemies.activity }),
			sliderSection({
				key: "level",
				title: "Level Filter",
				config: { min: 0, max: 100, step: 1 },
				defaults: { low: filters.enemies.levelStart, high: filters.enemies.levelEnd },
				formatCounter: (r) => `Level ${r.start} - ${r.end}`,
				test: (row, range) => {
					const level = convertToNumber(findElement("[class*='level__']", row).textContent);

					if (range.start && level < range.start) return false;
					if (range.end !== 100 && level > range.end) return false;

					return true;
				},
			}),
			presetSection({
				preset: "stats-estimates",
				enabled: () => settings.scripts.statsEstimate.global && settings.scripts.statsEstimate.enemies && hasAPIData(),
				defaults: filters.enemies.estimates,
			}),
			presetSection({
				preset: "ff-score",
				defaults: {
					min: filters.enemies.ffScoreMin,
					max: filters.enemies.ffScoreMax,
				},
				enabled: () => settings.scripts.ffScouter.gauge && settings.external.ffScouter && hasAPIData(),
			}),
		],
		onStateChange: async (state) => {
			await ttStorage.change({
				filters: {
					enemies: {
						enabled: state.enabled,
						activity: state.activity,
						levelStart: state.level.start,
						levelEnd: state.level.end,
						estimates: state.estimates ?? filters.enemies.estimates,
						ffScoreMax: state.ffScore?.max ?? filters.enemies.ffScoreMax,
						ffScoreMin: state.ffScore?.min ?? filters.enemies.ffScoreMin,
					},
				},
			});
			triggerCustomListener(EVENT_CHANNELS.FILTER_APPLIED, { filter: "Enemy Filter" });
		},
		preserveHeight: true,
	});

	await filter.run();
	filterSetupComplete = true;
}

export default class EnemyFilterFeature extends Feature {
	constructor() {
		super("Enemy Filter", "enemies");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.enemies.filter;
	}

	override async initialise() {
		await initialiseListeners();
	}

	override async execute() {
		await addFilterContainer();
	}

	override storageKeys() {
		return ["settings.pages.enemies.filter"];
	}
}
