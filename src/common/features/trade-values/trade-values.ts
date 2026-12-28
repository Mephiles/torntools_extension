import "./trade-values.css";
import { ITEM_RESOLVER, ttStorage } from "@common/utilities/context.ts";
import { elementBuilder, getHashParameters } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { filters, settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.TRADE, ({ step }) => addItemValues(step));
}

function isValidStep(step: string) {
	return ["view", "initiateTrade", "accept"].includes(step);
}

async function addItemValues(step = getHashParameters().get("step")!) {
	if (!isValidStep(step)) return;

	document.body.classList.add("tt-trade-values");
	await requireElement(".cont .color1 .desc > li .name");
	const localMappings: Record<string, string> = {};

	for (const log of findAllElements(".log li .msg:not(.tt-modified)")) {
		log.classList.add("tt-modified");
		const text = log.textContent;
		let totalValue = 0;

		if (!text.includes("says:") && text.includes("added")) {
			if (text.includes("$")) {
				totalValue = parseInt(text.match(/\$([\d,]*)/i)![1].replaceAll(",", ""));
			} else {
				const itemEntries = text
					.replace(" added", "")
					.replace(" to the trade", "")
					.split(",")
					.map((x) => x.trim());
				const quantityMap: { [name: string]: number } = {};
				for (const entry of itemEntries) {
					const nameRegex = entry.match(/(?<=x ).*/);
					const quantityRegex = entry.match(/\d+(?=x)/g);
					if (!nameRegex || !quantityRegex) {
						logger.info("(Trade Values) Ignoring item because it doesn't match anything.", entry);
						continue;
					}

					const name = nameRegex[0].replace(/\.$/, "");

					if (name in quantityMap) quantityMap[name] += parseInt(quantityRegex[0]);
					else quantityMap[name] = parseInt(quantityRegex[0]);
				}

				ITEM_RESOLVER.getAllFullItems()
					.filter((i) => Object.hasOwn(quantityMap, i.name))
					.forEach((i) => {
						localMappings[i.name] = i.id.toString();
						totalValue += quantityMap[i.name] * i.value.market_price;
					});
			}
			log.appendChild(elementBuilder({ type: "span", class: "tt-log-value", text: formatNumber(totalValue, { currency: true }) }));
		}
	}

	for (const side of findAllElements(".user.left:not(.tt-modified), .user.right:not(.tt-modified)")) {
		side.classList.add("tt-modified");
		let totalValue = 0;

		const cashInTrade = findElement(".cont .color1 .desc > li .name", side, true);
		if (cashInTrade && cashInTrade.textContent.trim() !== "No money in trade")
			totalValue += parseInt(cashInTrade.textContent.match(/\$([\d,]*)/i)![1].replaceAll(",", ""));

		for (const item of findAllElements(".cont .color2 .desc > li .name", side)) {
			if (item.textContent === "No items in trade") continue;

			const name = item.textContent.split(" x")[0].trim();
			const quantity = parseInt(item.textContent.split(" x")[1]) || 1;

			let marketValue = 0;
			if (Object.hasOwn(localMappings, name)) {
				marketValue = ITEM_RESOLVER.getFullItem(parseInt(localMappings[name]))?.value.market_price ?? 0;
			} else {
				marketValue = ITEM_RESOLVER.getAllFullItems().find((i) => i.name === name)?.value?.market_price ?? 0;
			}
			if (marketValue === 0) continue;

			const worth = parseInt((marketValue * quantity).toString());
			totalValue += worth;

			item.appendChild(elementBuilder({ type: "span", class: "tt-item-value", text: formatNumber(worth, { currency: true }) }));
		}

		if (totalValue !== 0) {
			side.appendChild(
				elementBuilder({
					type: "div",
					class: "tt-total-value",
					text: "Total value: ",
					children: [elementBuilder({ type: "span", text: formatNumber(totalValue, { currency: true }) })],
				}),
			);
		}

		const checkbox = elementBuilder({ type: "input", attributes: { type: "checkbox" } });
		if (filters.trade.hideValues) {
			checkbox.checked = true;
			for (const item of findAllElements(".tt-item-value", side)) {
				item.style.display = "none";
			}
		}
		checkbox.addEventListener("click", async () => {
			const style = checkbox.checked ? "none" : "block";
			const filterSetting = style !== "block";
			await ttStorage.change({ filters: { trade: { hideValues: filterSetting } } });
			filters.trade.hideValues = filterSetting;

			for (const item of findAllElements(".tt-item-value", side)) {
				item.style.display = style;
			}
		});
		const wrap = elementBuilder({
			type: "label",
			class: "tt-hide-values",
			text: "Hide item values",
			children: [checkbox],
		});

		findElement(".title-black", side).appendChild(wrap);
	}
}

export default class TradeValuesFeature extends Feature {
	constructor() {
		super("Trade Values", "trade");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.trade.itemValues;
	}

	override requirements() {
		if (!ITEM_RESOLVER.hasFullItems()) return "No API access.";

		return true;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await addItemValues();
	}

	override storageKeys() {
		return ["settings.pages.trade.itemValues"];
	}
}
