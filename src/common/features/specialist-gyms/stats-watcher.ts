import { findElement } from "@common/utilities/dom/find-elements.ts";
import { observeChain } from "@common/utilities/dom/requires.ts";
import { toRecord } from "@common/utilities/utilities.ts";
import { battleStats } from "./models/battle-stat.ts";
import type { BattleStat } from "./models/battle-stat.ts";

export function createStatsWatcher() {
	type ChangeCallback = (statsExist: boolean) => void;
	let onChangeCallback: ChangeCallback;
	let statsValueElementsMap: Partial<Record<BattleStat, Element>> = {};

	const chainObserver = observeChain(document, ['[class*="gymContent___"]:has([class*="properties___"] [class*="propertyValue___"])'], (gymContent) => {
		const statsObservers = battleStats.map((statName) => {
			const selector = `[class*="${statName.toLowerCase()}___"] [class*="propertyTitle___"] [class*="propertyValue___"]`;
			const observer = new MutationObserver(() => onChangeCallback?.(true));
			const element = findElement(selector, gymContent);
			statsValueElementsMap[statName] = element;
			observer.observe(element, { characterData: true, childList: true, subtree: true });

			return observer;
		});

		onChangeCallback?.(true);

		return () => {
			statsObservers.forEach((statObserver) => statObserver.disconnect());
			statsValueElementsMap = {};
			onChangeCallback?.(false);
		};
	});

	function readStats() {
		return toRecord(battleStats, (statName) => [statName, +statsValueElementsMap[statName]!.textContent.replaceAll(",", "")]);
	}

	function onChange(cb: ChangeCallback) {
		onChangeCallback = cb;
	}

	function dispose() {
		chainObserver.disconnect();
	}

	return {
		readStats,
		onChange,
		dispose,
	};
}

export type StatsWatcher = ReturnType<typeof createStatsWatcher>;
