import { ITEM_RESOLVER } from "@common/utilities/context.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import styles from "./ranked-war-value.module.css";

const REGEX_REWARD_LINE = /.*received .* bonus respect, (.*)/;
const REGEX_ITEM_ENTRY = /(\d+)x (.*)/;

async function showRWValue() {
	await requireElement(".members-bonus-row");

	findAllElements(".members-bonus-row").forEach((rewardRow) => {
		const matchedReward = rewardRow.textContent.match(REGEX_REWARD_LINE);
		if (!matchedReward) return;

		const items = matchedReward[1]
			.split(", ")
			.map((itemEntry) => {
				const itemMatch = itemEntry.match(REGEX_ITEM_ENTRY);
				if (!itemMatch) return null;

				const quantity = parseInt(itemMatch[1]);
				const itemName = itemMatch[2].trim();
				const item = ITEM_RESOLVER.getAllFullItems().find((item) => item.name === itemName);
				if (!item) return null;

				return quantity * item.value.market_price;
			})
			.filter((x) => x !== null);

		const value = items.reduce((total, value) => total + value, 0);

		rewardRow.appendChild(
			elementBuilder({
				type: "div",
				class: styles.rankedWarValue,
				text: `Total Value: ${formatNumber(value, { currency: true })}`,
			}),
		);
	});
}

export default class RankedWarValueFeature extends Feature {
	constructor() {
		super("Ranked War Value", "faction");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override requirements() {
		if (!ITEM_RESOLVER.hasFullItems()) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.pages.faction.rankedWarValue;
	}

	override async execute() {
		await showRWValue();
	}

	override storageKeys() {
		return ["settings.pages.faction.rankedWarValue"];
	}
}
