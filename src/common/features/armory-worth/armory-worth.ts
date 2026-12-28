import { isInternalFaction } from "@common/pages/factions-page.ts";
import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import "./armory-worth.css";
import { hasFactionAPIAccess } from "@common/utilities/connections/api.ts";
import type {
	FactionV1ArmorResponse,
	FactionV1BoostersResponse,
	FactionV1CesiumResponse,
	FactionV1DrugsResponse,
	FactionV1MedicalResponse,
	FactionV1TemporaryResponse,
	FactionV1WeaponsResponse,
} from "@common/utilities/connections/torn-api/api-v1.types.ts";
import { ITEM_RESOLVER } from "@common/utilities/context.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { settings, torndata, userdata } from "@common/utilities/storage/database.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";
import type { FactionBalanceResponse, FactionBasicResponse } from "tornapi-typescript";

type ArmoryWorthFetchResponse = FactionV1WeaponsResponse &
	FactionV1ArmorResponse &
	FactionV1TemporaryResponse &
	FactionV1MedicalResponse &
	FactionV1DrugsResponse &
	FactionV1BoostersResponse &
	FactionV1CesiumResponse &
	FactionBalanceResponse &
	FactionBasicResponse;

function addListener() {
	addCustomListener(EVENT_CHANNELS.FACTION_INFO, addWorth);
}

async function addWorth() {
	findElement(".tt-armory-worth", true)?.remove();

	const moneyLi = (await requireElement("#faction-info .f-info > li")).parentElement!;
	const selections = ["basic", "balance"];
	const legacySelections = ["weapons", "armor", "temporary", "medical", "drugs", "boosters", "cesium"] as const;

	if (userdata.faction && ttCache.hasValue("armory", userdata.faction.id)) {
		handleData(ttCache.get("armory", userdata.faction.id)!);
	} else {
		fetchData<ArmoryWorthFetchResponse>("tornv2", { section: "faction", selections, legacySelections: [...legacySelections] })
			.then((data) => {
				handleData(data);

				ttCache.set({ [data.basic.id]: data }, TO_MILLIS.SECONDS * 30, "armory");
			})
			.catch((err) => {
				logger.info("Error fetching armory data: ", err);
				moneyLi.classList.add("tt-modified");
				moneyLi.appendChild(
					elementBuilder({
						type: "li",
						class: "tt-armory-worth",
						children: [
							elementBuilder({ type: "span", text: "Armory value: ", class: "bold" }),
							elementBuilder({
								type: "span",
								text: err.error === "Incorrect ID-entity relation" ? "No faction API access." : "Error during fetching API data.",
							}),
						],
					}),
				);
			});
	}

	function handleData(data: ArmoryWorthFetchResponse) {
		const itemsWorth = legacySelections
			.flatMap((type): { ID: number; quantity: number }[] => {
				const value = data[type];
				return Array.isArray(value) ? value : [];
			})
			.map((item) => (ITEM_RESOLVER.getFullItem(item.ID)?.value.market_price ?? 0) * item.quantity)
			.reduce<number>((total, worth) => total + worth, 0);

		const points = data.balance.members.map((m) => m.points).reduce((total, points) => total + points, data.balance.faction.points);
		const pointsWorth = points * torndata.stats.currency.points_average_cost;

		const total = itemsWorth + pointsWorth;
		moneyLi.classList.add("tt-modified");
		moneyLi.appendChild(
			elementBuilder({
				type: "li",
				class: "tt-armory-worth",
				children: [
					elementBuilder({ type: "span", text: "Armory value: " }),
					elementBuilder({ type: "span", text: formatNumber(total, { currency: true }) }),
				],
			}),
		);
	}
}

export default class ArmoryWorthFeature extends Feature {
	constructor() {
		super("Armory Worth", "faction");
	}

	override precondition() {
		return isInternalFaction;
	}

	override isEnabled() {
		return settings.pages.faction.armoryWorth;
	}

	override initialise() {
		addListener();
	}

	override async reload() {
		await addWorth();
	}

	override storageKeys() {
		return ["settings.pages.faction.armoryWorth"];
	}

	override requirements() {
		if (!hasFactionAPIAccess()) return "No faction API access.";

		return true;
	}
}
