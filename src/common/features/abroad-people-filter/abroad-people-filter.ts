import { hasAPIData } from "@common/utilities/connections/api.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { DuoCheckboxValue } from "@common/utilities/dom/elements/checkbox-duo/checkbox-duo.ts";
import {
	checkboxesSection,
	createFilter,
	defaultFactionsItems,
	duoCheckboxesSection,
	getSpecialIcons,
	presetSection,
	sliderSection,
} from "@common/utilities/dom/filters.ts";
import type { DuoCheckboxState, FilterController } from "@common/utilities/dom/filters.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { filters, settings } from "@common/utilities/storage/database.ts";
import { extractFactionsFromPage, isAbroad, SPECIAL_FILTER_ICONS } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

let filter: FilterController | undefined;

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.STATS_ESTIMATED, ({ row }) => filter?.runScoped({ rows: [row], sections: ["statsEstimates"] }));
	addCustomListener(EVENT_CHANNELS.FF_SCOUTER_GAUGE, () => filter?.runScoped({ sections: ["ffScore"] }));
}

interface AbroadPeopleFilterState {
	enabled: boolean;
	activity: string[];
	faction: string;
	special: DuoCheckboxState;
	status: string[];
	level: { start: number; end: number };
	statsEstimates: string[] | undefined;
	ffScore: { min: number; max: number } | undefined;
}

async function addFilterContainer() {
	await requireElement(".users-list");

	const sections = [
		presetSection({
			preset: "activity",
			defaults: filters.abroadPeople.activity,
		}),

		presetSection({
			preset: "faction",
			getOptions: () => [...defaultFactionsItems, ...extractFactionsFromPage().map((faction) => ({ value: faction, description: faction }))],
			default: filters.abroadPeople.faction,
		}),

		duoCheckboxesSection({
			key: "special",
			title: "Special",
			items: ["New Player", "In Company", "In Faction", "Is Donator", "Has Bounties", "Bazaar Open"],
			defaults: filters.abroadPeople.special,
			test: (row, special) => {
				const match = Object.entries(special)
					.filter(([, value]) => value !== DuoCheckboxValue.BOTH && value !== DuoCheckboxValue.NONE)
					.find(([key, value]) => {
						const icons = getSpecialIcons(row);
						const filterIcons = SPECIAL_FILTER_ICONS[key];
						return (
							(value === DuoCheckboxValue.YES && !icons.some((foundIcon) => filterIcons.includes(foundIcon))) ||
							(value === DuoCheckboxValue.NO && icons.some((foundIcon) => filterIcons.includes(foundIcon)))
						);
					});

				return !match;
			},
		}),

		checkboxesSection({
			key: "status",
			title: "Status",
			items: [
				{ id: "okay", description: "Okay" },
				{ id: "hospital", description: "Hospital" },
			],
			defaults: filters.abroadPeople.status,
			test: (row, status) => {
				if (!status.length || status.length === 2) return true;

				const rowStatus = findElement(".status :last-child", row).textContent.toLowerCase().trim();
				return status.includes(rowStatus);
			},
		}),

		sliderSection({
			key: "level",
			title: "Level Filter",
			config: { min: 0, max: 100, step: 1 },
			defaults: { low: filters.abroadPeople.levelStart, high: filters.abroadPeople.levelEnd },
			formatCounter: (r) => `Level ${r.start} - ${r.end}`,
			test: (row, range) => {
				const level = convertToNumber(findElement(".level", row).textContent);

				if (range.start && level < range.start) return false;
				if (range.end !== 100 && level > range.end) return false;

				return true;
			},
		}),

		presetSection({
			preset: "stats-estimates",
			enabled: () => settings.scripts.statsEstimate.global && settings.scripts.statsEstimate.userlist && hasAPIData(),
			defaults: filters.abroadPeople.estimates,
		}),

		presetSection({
			preset: "ff-score",
			enabled: () => settings.scripts.ffScouter.gauge && settings.external.ffScouter && hasAPIData(),
			defaults: { min: filters.abroadPeople.ffScoreMin ?? 0, max: filters.abroadPeople.ffScoreMax },
		}),
	];

	filter = createFilter<AbroadPeopleFilterState>({
		rowSelector: ".users-list > li",
		container: {
			title: "People Filter",
			class: "mt10",
			nextElement: findElement(".users-list-title"),
		},
		statisticsLabel: "players",
		enabled: filters.abroadPeople.enabled,
		sections,
		onStateChange: async (state) => {
			await ttStorage.change({
				filters: {
					abroadPeople: {
						enabled: state.enabled,
						activity: state.activity,
						faction: state.faction,
						special: state.special,
						status: state.status,
						levelStart: state.level.start,
						levelEnd: state.level.end,
						estimates: state.statsEstimates ?? filters.abroadPeople.estimates,
						ffScoreMax: state.ffScore?.max ?? filters.abroadPeople.ffScoreMax,
						ffScoreMin: state.ffScore?.min ?? filters.abroadPeople.ffScoreMin,
					},
				},
			});

			triggerCustomListener(EVENT_CHANNELS.FILTER_APPLIED, { filter: "People Filter" });
		},
	});
}

export default class AbroadPeopleFilterFeature extends Feature {
	constructor() {
		super("People Filter", "travel");
	}

	override precondition() {
		return isAbroad();
	}

	override isEnabled() {
		return settings.pages.travel.peopleFilter;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await addFilterContainer();
	}

	override storageKeys() {
		return ["settings.pages.travel.peopleFilter"];
	}
}
