import { ttStorage } from "@common/utilities/context.ts";
import { checkboxSection, createFilter, defaultFactionsItems, presetSection, sliderSection } from "@common/utilities/dom/filters.ts";
import type { FilterController, SliderRange } from "@common/utilities/dom/filters.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { filters, settings } from "@common/utilities/storage/database.ts";
import { extractFactionsFromPage, getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

let filter: FilterController | undefined;

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.HOSPITAL_SWITCH_PAGE, () => filter?.run());
}

interface HospitalFilterState {
	enabled: boolean;
	activity: string[];
	revivesOn: boolean;
	faction: string;
	time: SliderRange;
	level: SliderRange;
}

async function addFilterContainer() {
	await requireElement(".userlist-wrapper.hospital-list-wrapper .users-list .time");

	const sections = [
		presetSection({
			preset: "activity",
			defaults: filters.hospital.activity,
		}),

		checkboxSection({
			key: "revivesOn",
			title: "Revives On",
			label: "Enabled",
			defaultValue: filters.hospital.revivesOn,
			test: (row, revivesOn) => {
				if (!revivesOn) return true;

				return !findElement(".revive", row, true)?.classList?.contains("reviveNotAvailable");
			},
		}),

		presetSection({
			preset: "faction",
			getOptions: () => [...defaultFactionsItems, ...extractFactionsFromPage().map((faction) => ({ value: faction, description: faction }))],
			default: filters.hospital.faction,
		}),

		sliderSection({
			key: "time",
			title: "Time Filter",
			config: { min: 0, max: 100, step: 1 },
			defaults: { low: filters.hospital.timeStart, high: filters.hospital.timeEnd },
			formatCounter: ({ start, end }) => `Time ${start}h - ${end}h`,
			test: (row, range) => {
				const hoursLeft = parseInt(findElement(".info-wrap .time", row, true)?.lastChild?.textContent?.match(/(\d*)h/)?.[1] ?? "") || 0;

				if (range.start && hoursLeft < range.start) return false;
				if (range.end !== 100 && hoursLeft > range.end) return false;

				return true;
			},
		}),

		sliderSection({
			key: "level",
			title: "Level Filter",
			config: { min: 0, max: 100, step: 1 },
			defaults: { low: filters.hospital.levelStart, high: filters.hospital.levelEnd },
			formatCounter: ({ start, end }) => `Level ${start} - ${end}`,
			test: (row, range) => {
				const level = convertToNumber(findElement(".info-wrap .level", row).textContent);

				if (range.start && level < range.start) return false;
				if (range.end !== 100 && level > range.end) return false;

				return true;
			},
		}),
	];

	filter = createFilter<HospitalFilterState>({
		rowSelector: ".users-list > li",
		container: {
			title: "Hospital Filter",
			class: "mt10",
			nextElement: findElement(".users-list-title"),
			compact: true,
		},
		statisticsLabel: "players",
		enabled: filters.hospital.enabled,
		sections,
		onStateChange: async (state) => {
			await ttStorage.change({
				filters: {
					hospital: {
						enabled: state.enabled,
						activity: state.activity,
						revivesOn: state.revivesOn,
						faction: state.faction,
						timeStart: state.time.start,
						timeEnd: state.time.end,
						levelStart: state.level.start,
						levelEnd: state.level.end,
					},
				},
			});
		},
	});
}

export default class HospitalFilterFeature extends Feature {
	constructor() {
		super("Hospital Filter", "hospital");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.hospital.filter;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await addFilterContainer();
	}

	override storageKeys() {
		return ["settings.pages.hospital.filter"];
	}
}
