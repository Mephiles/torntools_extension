import type { PropertiesPage } from "@common/pages/properties-page.ts";
import { elementBuilder, getHashParameters } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { convertToNumber, formatNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

const SUPPORTED_ROUTES: PropertiesPage[] = ["all-properties", "spouse-properties", "your-properties"];

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.PROPERTIES__ROUTE, async ({ route }) => {
		if (!SUPPORTED_ROUTES.includes(route.page)) return;

		await addPropertyValues();
	});
	addCustomListener(EVENT_CHANNELS.PROPERTIES__ROUTE_PAGE, async ({ route }) => {
		if (!SUPPORTED_ROUTES.includes(route.page)) return;

		await addPropertyValues();
	});
}

async function addPropertyValues() {
	await requireElement("#properties-page-wrap .properties-list .title");

	for (const property of findAllElements(".properties-list > *:not(.clear):not(:has(.tt-property-value))")) {
		const info = findElement(".info > li:nth-child(2)", property, true);
		if (!info) continue;

		findElement(".title", property).insertAdjacentElement(
			"beforeend",
			elementBuilder({
				type: "span",
				class: "tt-property-value",
				text: ` (${formatNumber(convertToNumber(info.textContent), { currency: true })})`,
			}),
		);
	}
}

export default class PropertyValuesFeature extends Feature {
	constructor() {
		super("Property Values", "property");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.property.value;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		const p = getHashParameters().get("p");
		if (p && p !== "properties" && p !== "yourProperties" && p !== "spousesProperties") return;

		await addPropertyValues();
	}

	override storageKeys() {
		return ["settings.pages.property.value"];
	}
}
