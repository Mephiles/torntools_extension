import { createContainer } from "@common/utilities/dom/containers.ts";
import { checkDevice, elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement, findElementWithText } from "@common/utilities/dom/find-elements.ts";
import { requireContent } from "@common/utilities/dom/requires.ts";
import { convertToNumber, dropDecimals, formatNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus, isAbroad, isFlying } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import styles from "./effective-battle-stats.module.css";

async function showEffectiveBattleStats() {
	await requireContent();

	const statsContainer = findElement("ul.info-cont-wrap", findElementWithText("h5", "Battle Stats").parentElement!.nextElementSibling!);
	const { content } = createContainer("Effective Battle Stats", {
		class: styles.effectiveBattleStats,
		collapsible: false,
		applyRounding: false,
		compact: true,
		parentElement: statsContainer,
	});

	let effectiveTotal = 0;
	const stats = ["Strength", "Defense", "Speed", "Dexterity"];
	for (let i = 0; i < stats.length; i++) {
		const base = convertToNumber(findElement(`li:nth-child(${i + 1}) .desc`, statsContainer).textContent);

		const modifierText = findElement(`li:nth-child(${i + 1}) .mod`, statsContainer).textContent.trim();
		let modifier: number;
		if (modifierText.charAt(0) === "+") modifier = parseInt(modifierText.slice(1, -1)) / 100 + 1;
		else modifier = 1 - parseInt(modifierText.slice(1, -1)) / 100;
		const effective = dropDecimals(base * modifier);

		effectiveTotal += effective;
		content.appendChild(newRow(stats[i], formatNumber(effective)));
	}

	content.appendChild(newRow("Total", formatNumber(effectiveTotal)));

	function newRow(name: string, value: string) {
		return elementBuilder({
			type: "li",
			class: styles.row,
			children: [elementBuilder({ type: "div", class: styles.name, text: name }), elementBuilder({ type: "div", class: styles.value, text: value })],
		});
	}
}

export default class EffectiveBattleStatsFeature extends Feature {
	constructor() {
		super("Effective Battle Stats", "home");
	}

	override precondition() {
		return getPageStatus().access && !isFlying() && !isAbroad();
	}

	override isEnabled() {
		return settings.pages.home.effectiveStats;
	}

	override async requirements() {
		await checkDevice();
		return true;
	}

	override async execute() {
		await showEffectiveBattleStats();
	}

	override storageKeys() {
		return ["settings.pages.home.effectiveStats"];
	}
}
