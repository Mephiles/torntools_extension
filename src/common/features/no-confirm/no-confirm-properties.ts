import type { TornInternalSellProperty } from "@common/pages/properties-page.ts";
import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { displayAlert } from "@common/utilities/dom/alerts.ts";
import { getHashParameters } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";

function initialise() {
	addCustomListener(EVENT_CHANNELS.PROPERTIES__ROUTE, async ({ route: { page, paramTab } }) => {
		if (page !== "options" || paramTab !== "sell") return;

		await startFeature();
	});
	addCustomListener(EVENT_CHANNELS.PROPERTIES__ROUTE_PAGE, async ({ route: { page, paramTab } }) => {
		if (page !== "options" || paramTab !== "sell") return;

		await startFeature();
	});
}

async function startFeature() {
	const sellButton = findElement(".btn:has(input[type='submit'][value='SELL'][data-to='agent'])", true);
	if (!sellButton) return;

	sellButton.addEventListener("click", async (event) => {
		event.preventDefault();
		event.stopPropagation();

		const propertyId = parseInt(getHashParameters().get("ID")!);

		await sellProperty(propertyId)
			.then((result) => {
				if (!result.success) {
					logger.warn("Failed to sell your property in a single click.", result);
					displayAlert({ type: "error", title: "Property Sell", text: result.text });
					return;
				}

				const actionWrapper = sellButton.closest(".agent.cont .wrap");
				if (!actionWrapper) return;

				actionWrapper.innerHTML = `
					${result.text} 
					<span class="btn-wrap silver">
						<a class="btn" href="${result.link}">
 							<span class="torn-btn">BACK</span>
						</a>
					</span>
				`;
			})
			.catch((cause) => {
				logger.error("Failed to sell your property in a single click.", cause);
				displayAlert({ type: "error", title: "Property Sell", text: "Something went wrong" });
			});
	});
}

function sellProperty(propertyId: number) {
	const body = new URLSearchParams();
	body.set("step", "sellProperty");
	body.set("to", "agent");
	body.set("route", "properties");
	body.set("ID", propertyId.toString());

	return fetchData<TornInternalSellProperty>("torn_direct", { action: "properties.php", method: "POST", body });
}

export default class NoConfirmPropertiesFeature extends Feature {
	constructor() {
		super("Properties No Confirm", "properties");
	}

	override isEnabled() {
		return settings.scripts.noConfirm.propertiesSell;
	}

	override initialise() {
		initialise();
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys() {
		return ["settings.scripts.noConfirm.propertiesSell"];
	}
}
