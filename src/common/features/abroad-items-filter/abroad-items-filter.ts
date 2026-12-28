import { markTravelTableColumns } from "@common/pages/travel-abroad-page.ts";
import { FEATURE_MANAGER, RUNTIME_INFORMATION, ttStorage } from "@common/utilities/context.ts";
import { checkboxesSection, checkboxSection, createFilter, selectorExemption } from "@common/utilities/dom/filters.ts";
import type { FilterController } from "@common/utilities/dom/filters.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { filters, settings } from "@common/utilities/storage/database.ts";
import { getPageStatus, isAbroad, TAX_RATES } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import TravelItemProfitsFeature from "@features/travel-item-profits/travel-item-profits.ts";
import travelItemProfitsStyles from "@features/travel-item-profits/travel-item-profits.module.css";

const SALES_TAX = TAX_RATES.salesTaxPercentage;
const ANONYMOUS_TAX = TAX_RATES.sellAnonymouslyPercentage;

let filter: FilterController | undefined;

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.FEATURE_ENABLED, (feature) => {
		if (feature.name !== "Travel Item Profits") return;

		filter?.rerenderSections();
	});
	addCustomListener(EVENT_CHANNELS.FEATURE_RELOADED, (feature) => {
		if (feature.name !== "Travel Item Profits") return;

		filter?.rerenderSections();
	});
	addCustomListener(EVENT_CHANNELS.TRAVEL_ABROAD__SHOP_REFRESH, () => filter?.run());
	addCustomListener(EVENT_CHANNELS.TRAVEL_ABROAD__SHOP_LOAD, () => filter?.run());
	addCustomListener(EVENT_CHANNELS.TRAVEL_ABROAD__ITEM_BOUGHT, () => filter?.run());
}

interface AbroadItemsFilterState {
	enabled: boolean;
	profitOnly: boolean | null;
	outOfStock: boolean;
	categories: string[];
	taxes: string[];
}

async function addFilterContainer() {
	await requireElement("[class*='stockTableWrapper___'] > li");

	await markTravelTableColumns();

	const sections = [
		selectorExemption({ key: "boughtItems", selector: "[class*='buyPanel___']" }),

		checkboxSection({
			key: "profitOnly",
			title: "Profit",
			label: "Only Profit",
			defaultValue: filters.abroadItems.profitOnly,
			enabled: () => FEATURE_MANAGER.isEnabled(TravelItemProfitsFeature),
			test: (row, profitOnly) => {
				if (!profitOnly) return true;

				const profitElement = findElement(`.${travelItemProfitsStyles.travelMarketCell}`, row, true);
				if (!profitElement) return false;

				return convertToNumber(profitElement.dataset.ttValue) >= 0;
			},
		}),

		checkboxSection({
			key: "outOfStock",
			title: "Out of stock",
			label: "Hide out of stock",
			defaultValue: filters.abroadItems.outOfStock,
			test: (row, outOfStock) => {
				if (!outOfStock) return true;

				const stockElement = findElement("[data-tt-content-type='stock']", row, true);
				if (!stockElement) return true;

				return convertToNumber(stockElement.textContent) > 0;
			},
		}),

		checkboxesSection({
			key: "categories",
			title: "Category",
			items: [
				{ id: "plushie", description: "Plushies" },
				{ id: "flower", description: "Flowers" },
				{ id: "drug", description: "Drugs" },
				{ id: "weapon", description: "Weapons" },
				{ id: "temporary", description: "Temporary" },
				{ id: "defensive", description: "Defensive" },
				{ id: "other", description: "Other" },
			],
			defaults: filters.abroadItems.categories,
			test: (row, categories) => {
				if (!categories.length || categories.length === 6) return true;

				const typeElement = findElement("[data-tt-content-type='type']", row, true);
				if (!typeElement) return false;

				const itemCategory = typeElement.textContent.split(" ")[1]?.toLowerCase() ?? "";
				const simpleCategory = simplifyItemCategory(itemCategory);

				return categories.includes(simpleCategory);
			},
		}),

		checkboxesSection({
			key: "taxes",
			title: "Taxes",
			enabled: () =>
				FEATURE_MANAGER.isEnabled(TravelItemProfitsFeature) &&
				// Never show this to a userscript user, as the storage between 2 script is not really shared. Instead, we'll force our own opinionated choice.
				!RUNTIME_INFORMATION.isUserscript(),
			items: [
				{ id: "salestax", description: `${SALES_TAX}% Sales Tax` },
				{ id: "anonymous", description: `${ANONYMOUS_TAX}% Anonymous Tax` },
			],
			defaults: filters.abroadItems.taxes,
			test: () => true, // doesn't actually filter, just for updating the database
		}),
	];

	filter = createFilter<AbroadItemsFilterState>({
		rowSelector: "[class*='stockTableWrapper___'] > li",
		container: {
			title: "Abroad Item Filter",
			class: "mb10",
			nextElement: findElement("[class*='shops__']"),
		},
		statisticsLabel: "items",
		enabled: filters.abroadItems.enabled,
		sections,
		onStateChange: async (state) => {
			await ttStorage.change({
				filters: {
					abroadItems: {
						enabled: state.enabled,
						outOfStock: state.outOfStock,
						profitOnly: state.profitOnly ?? filters.abroadItems.profitOnly,
						categories: state.categories,
						taxes: state.taxes ?? filters.abroadItems.taxes,
					},
				},
			});
		},
	});
}

const weaponTypes = new Set(["melee", "primary", "secondary"]);
const allowedCategories = new Set(["plushie", "flower", "drug", "temporary", "defensive"]);

function simplifyItemCategory(category: string) {
	if (weaponTypes.has(category)) return "weapon";

	return allowedCategories.has(category) ? category : "other";
}

export default class AbroadItemsFilterFeature extends Feature {
	constructor() {
		super("Abroad Item Filter", "travel");
	}

	override precondition() {
		return isAbroad() && getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.travel.itemFilter;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await addFilterContainer();
	}

	override storageKeys() {
		return ["settings.pages.travel.itemFilter"];
	}
}
