import "./mission-rewards.css";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { ITEM_RESOLVER } from "@common/utilities/context.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { getPageStatus, isFlying } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function initialise() {
	addCustomListener(EVENT_CHANNELS.MISSION_REWARDS, showRewards);
}

async function showRewards() {
	await requireElement("ul.rewards-list li");

	const credits = parseInt(findElement(".total-mission-points").textContent.replace(",", ""));

	for (const reward of findAllElements(".rewards-list li")) {
		const information = JSON.parse(reward.dataset.ammoInfo!);
		const { points, basicType: type } = information;

		// Show if you can afford it.
		const actionsWrap = findElement(".act-wrap", reward);
		actionsWrap.classList.add("tt-mission-reward", credits < points ? "not-affordable" : "affordable");

		if (type === "Ammo") {
			const { title: size, ammoType } = information;

			const ammoSize = (userdata.ammo ?? []).find((ammo) => ammo.name === size)?.types.find((ammoSize) => ammoSize.name === ammoType);
			const owned = ammoSize?.quantity ?? 0;

			actionsWrap.insertBefore(
				elementBuilder({
					type: "div",
					children: [
						elementBuilder({
							type: "div",
							class: "tt-mission-reward-owned",
							text: "Owned: ",
							children: [elementBuilder({ type: "span", text: formatNumber(owned) })],
						}),
					],
				}),
				findElement(".actions", actionsWrap, true),
			);
			reward.classList.add("tt-modified");
		} else if (type === "Item") {
			const { image: id, amount } = information;
			if (!id || typeof id !== "number") continue;

			const fullItem = ITEM_RESOLVER.getFullItem(id);
			if (!fullItem) continue;

			const value = fullItem.value.market_price;
			const totalValue = amount * value;

			findElement(".img-wrap", reward).appendChild(
				elementBuilder({ type: "span", class: "tt-mission-reward-individual", text: formatNumber(value, { currency: true }) }),
			);

			actionsWrap.insertBefore(
				elementBuilder({
					type: "div",
					children: [
						elementBuilder({
							type: "div",
							text: "Total value: ",
							class: "tt-mission-reward-total",
							children: [
								elementBuilder({
									type: "span",
									text: formatNumber(totalValue, { shorten: totalValue > 10e6 ? 2 : true, currency: true }),
								}),
							],
						}),
						elementBuilder({
							type: "div",
							text: "Credit value: ",
							class: "tt-mission-reward-points",
							children: [
								elementBuilder({
									type: "span",
									text: formatNumber(totalValue / points, { currency: true }),
								}),
							],
						}),
					],
				}),
				findElement(".actions", actionsWrap),
			);
			reward.classList.add("tt-modified");
		}
	}
}

export default class MissionRewardsFeature extends Feature {
	constructor() {
		super("Mission Rewards", "missions");
	}

	override precondition() {
		return getPageStatus().access && !isFlying();
	}

	override isEnabled() {
		return settings.pages.missions.rewards;
	}

	override initialise() {
		initialise();
	}

	override async execute() {
		await showRewards();
	}

	override storageKeys() {
		return ["settings.pages.missions.rewards"];
	}

	override async requirements() {
		if (!hasAPIData() || !settings.apiUsage.user.ammo) return "No API access.";
		return true;
	}
}
