import { COMMON_PROPERTY_TYPES } from "@common/constants/torn/properties.ts";
import type { PropertiesPage } from "@common/pages/properties-page.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { getHashParameters } from "@common/utilities/dom/dom.ts";
import { createFilter, multiSelectSection, radioSection, sliderSection } from "@common/utilities/dom/filters.ts";
import type { FilterController, SliderRange } from "@common/utilities/dom/filters.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { filters, settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

const SUPPORTED_ROUTES: PropertiesPage[] = ["all-properties", "spouse-properties", "your-properties"];

let filter: FilterController | undefined;

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.PROPERTIES__ROUTE, async ({ route }) => {
		if (!SUPPORTED_ROUTES.includes(route.page)) return;

		await reattachFilter();
	});
	addCustomListener(EVENT_CHANNELS.PROPERTIES__ROUTE_PAGE, async ({ route }) => {
		if (!SUPPORTED_ROUTES.includes(route.page)) return;

		await reattachFilter();
	});
}

interface PropertiesFilterState {
	enabled: boolean;
	daysOnLease: SliderRange;
	status: string;
	types: string[];
}

const REGEX_LEASED = /Leased to (?<name>.*) \((?<left>\d+) \/ (?<total>\d+) days\)/;

async function addFilterContainer() {
	await requireElement(".properties-list > li");

	const sections = [
		sliderSection({
			key: "daysOnLease",
			title: "Days left on lease",
			config: { min: 1, max: 100, step: 1 },
			defaults: { low: filters.properties.daysOnLeaseLow, high: filters.properties.daysOnLeaseHigh },
			formatCounter: ({ start, end }) => `${start} - ${end} days`,
			test: (row, range) => {
				const description = findElement(".image-description > span", row, true);
				if (!description) return true;

				const leaseMatch = REGEX_LEASED.exec(description.textContent.trim());
				if (!leaseMatch) return true;

				const days = parseInt(leaseMatch.groups!.left);
				if (isNaN(days)) return false;

				return days >= range.start && days <= range.end;
			},
		}),

		radioSection({
			key: "status",
			title: "Status",
			items: [
				{ description: "All", value: "all" },
				{ description: "Occupied", value: "occupied" },
				{ description: "Leased", value: "leased" },
				{ description: "Empty", value: "empty" },
			],
			defaultValue: filters.properties.status,
			test: (row, status) => {
				if (status === "all") return true;

				const description = findElement(".image-description > span", row, true)?.textContent.toLowerCase();
				if (!description) return false;

				if (status === "occupied") return description?.includes("living");
				else if (status === "leased") return description?.includes("leased to");
				else if (status === "empty") return description?.includes("owned");
				else return true;
			},
		}),

		multiSelectSection({
			key: "types",
			title: "Types",
			items: COMMON_PROPERTY_TYPES.map((property) => ({ value: property, description: property })),
			defaults: filters.properties.types,
			test: (row, types) => {
				if (!types.length) return true;

				const image = findElement(".image-place img[alt]", row);
				const type = image.getAttribute("alt")!.replace("Spouse's ", "");

				return types.includes(type);
			},
		}),
	];

	filter = createFilter<PropertiesFilterState>({
		rowSelector: ".properties-list > li:not(.clear)",
		container: {
			title: "Properties Filter",
			class: "mt10 mb10",
			previousElement: findElement(".properties-tabs, .gallery-wrapper, .properties-list"),
		},
		statisticsLabel: "properties",
		enabled: filters.properties.enabled,
		sections,
		onStateChange: async (state) => {
			await ttStorage.change({
				filters: {
					properties: {
						enabled: state.enabled,
						daysOnLeaseLow: state.daysOnLease.start,
						daysOnLeaseHigh: state.daysOnLease.end,
						status: state.status,
						types: state.types,
					},
				},
			});
		},
		onAfterRun: () => {
			filter?.getRows().forEach((row) => row.classList.remove("t-m-clear", "m-clear"));
			filter?.getRows(true).forEach((row, index) => {
				if ((index + 1) % 2 === 0) row.classList.add("t-m-clear");
				if ((index + 1) % 3 === 0) row.classList.add("m-clear");
			});
		},
		presets: { key: "properties" },
	});
}

async function reattachFilter() {
	if (!filter) {
		await addFilterContainer();
		return;
	}

	filter.reattach({ previousElement: findElement(".properties-tabs, .gallery-wrapper, .properties-list") });
	await filter.run();
}

export default class PropertiesFilterFeature extends Feature {
	constructor() {
		super("Properties Filter", "properties");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.property.filter;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		const p = getHashParameters().get("p");
		if (p && p !== "properties" && p !== "yourProperties" && p !== "spousesProperties") return;

		await addFilterContainer();
	}

	override storageKeys() {
		return ["settings.pages.property.filter"];
	}
}
