import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { RUNTIME_INFORMATION } from "@common/utilities/context.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus, isAbroad } from "@common/utilities/torn.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import { ExecutionTiming, Feature } from "@features/feature.ts";

export interface SyncItem {
	id: number;
	quantity: number;
	cost: number;
}

let nextUpdate = 0;

function initialise() {
	addCustomListener(EVENT_CHANNELS.TRAVEL_ABROAD__SHOP_LOAD, ({ items, country }) => syncData(items, country));
}

function syncData(items: SyncItem[], country: string) {
	if (Date.now() < nextUpdate) {
		return;
	}
	nextUpdate = Date.now() + TO_MILLIS.SECONDS * 30;

	const data = {
		...(RUNTIME_INFORMATION.isUserscript()
			? {
					client: "TT Userscript",
					author_name: "DeKleineKobini",
					author_id: 2114440,
				}
			: {
					client: "TornTools",
					author_name: "Mephiles",
					author_id: 2087524,
				}),
		version: RUNTIME_INFORMATION.getVersion(),
		country: country.trim().slice(0, 3).toLowerCase(),
		items,
	};

	if (settings.external.yata) {
		fetchData("yata", { section: "travel/import/", method: "POST", body: data })
			.then((response) => logger.info("Updated YATA abroad prices.", response))
			.catch((error) => {
				logger.warn("Failed to update YATA abroad prices.", error);
			});
	}
	if (settings.external.prometheus) {
		fetchData("prometheus", { section: "travel", method: "POST", body: data })
			.then((response) => logger.info("Updated Prometheus abroad prices.", response))
			.catch((error) => {
				logger.warn("Failed to update Prometheus abroad prices.", error);
			});
	}
	if (settings.external.tornintel) {
		fetchData("tornintel", { section: "foreign-stock/upload", method: "POST", body: data })
			.then((response) => logger.info("Updated Torn Intel abroad prices.", response))
			.catch((error) => {
				logger.warn("Failed to update Torn Intel abroad prices.", error);
			});
	}
}

export default class TravelSyncFeature extends Feature {
	constructor() {
		super("Travel Sync", "travel", ExecutionTiming.DOM_INTERACTIVE);
	}

	override precondition() {
		return isAbroad() && getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.travel.table;
	}

	override initialise() {
		initialise();
	}

	override storageKeys() {
		return ["settings.pages.travel.table", "settings.external.yata", "settings.external.prometheus", "settings.external.tornintel"];
	}

	override requirements() {
		if (!settings.external.yata && !settings.external.prometheus && !settings.external.tornintel) return "Prometheus, Torn Intel and YATA not enabled";

		return true;
	}
}
