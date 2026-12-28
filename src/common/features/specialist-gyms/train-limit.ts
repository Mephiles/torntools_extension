import { findElement } from "@common/utilities/dom/find-elements.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { settings, torndata, userdata } from "@common/utilities/storage/database.ts";
import { getUserBar } from "@common/utilities/torn.ts";
import { estimateGymGains, gymPerkMultiplier } from "@features/gym-gain-estimate/gym-gain-calculation.ts";
import { battleStats } from "./models/battle-stat.ts";
import type { BattleStat } from "./models/battle-stat.ts";
import type { SpecialGymsCalcResult } from "./stats-calculations.ts";

type StatKey = "strength" | "defense" | "speed" | "dexterity";

interface TrainButtonGuard {
	/** Whether the current `disabled` attribute was set by us, instead of by the game. */
	applied: boolean;
	originalTitle: string;
	observer: MutationObserver;
}

/** The number of trains that will actually run, limited by the requested amount and the available energy. */
export function getActualTrainCount(requestedTrains: number, energy: number, energyCost: number) {
	if (requestedTrains <= 0 || energyCost <= 0) return 0;

	return Math.min(requestedTrains, Math.floor(Math.max(0, energy) / energyCost));
}

/** Disables the train button of a stat when the estimated gain would exceed the amount the selected specialist gyms allow. */
export function createTrainLimitGuard(getStats: () => Record<BattleStat, number>, getGymsData: () => SpecialGymsCalcResult) {
	const guards = new WeakMap<HTMLButtonElement, TrainButtonGuard>();
	const buttons = new Set<HTMLButtonElement>();
	let properties: Element | undefined;
	let timer: ReturnType<typeof setTimeout> | undefined;

	function scheduleRefresh() {
		clearTimeout(timer);
		timer = setTimeout(refresh, 0);
	}

	function stopListening() {
		properties?.removeEventListener("input", scheduleRefresh);
		properties?.removeEventListener("click", scheduleRefresh);
		properties = undefined;
	}

	function startListening(element: Element) {
		if (properties === element) return;

		stopListening();
		properties = element;
		element.addEventListener("input", scheduleRefresh);
		element.addEventListener("click", scheduleRefresh);
	}

	function apply(button: HTMLButtonElement, shouldDisable: boolean, message: string, keepDisabled = false) {
		let guard = guards.get(button);

		if (!guard) {
			const created: TrainButtonGuard = { applied: false, originalTitle: button.title, observer: undefined! };
			created.observer = new MutationObserver(() => {
				// The game changed the attribute itself, so the button is no longer ours to enable.
				if (button.disabled !== created.applied) created.applied = false;
			});
			created.observer.observe(button, { attributes: true, attributeFilter: ["disabled"] });
			guards.set(button, created);
			buttons.add(button);
			guard = created;
		}

		if (shouldDisable) {
			if (!button.disabled) {
				button.disabled = true;
				guard.applied = true;
			}

			button.title = message;
		} else {
			if (guard.applied) {
				if (!keepDisabled) button.disabled = false;
				guard.applied = false;
			}

			button.title = guard.originalTitle;
		}
	}

	function refresh() {
		timer = undefined;

		const list = findElement('[class*="gymContent___"] > [class*="properties___"]', document, true);
		if (!list) return;

		startListening(list);

		const enabled = settings.pages.gym.specialistDisableTrain;
		const gymsData = getGymsData();
		const stats = getStats();
		const logo = findElement<HTMLImageElement>("#gymroot img[class*='logo_']", document, true);
		const gym = logo ? torndata.gyms?.find((item) => item.name === logo.alt) : undefined;
		const happy = enabled && gym ? getUserBar("happy")[0] : 0;
		const energy = enabled && gym ? getUserBar("energy")[0] : 0;
		const perksAvailable = enabled && settings.apiUsage.user.perks && userdata.perks;

		for (const battleStat of battleStats) {
			const row = findElement(`[class*="${battleStat.toLowerCase()}___"]`, list, true);
			const button = row ? findElement<HTMLButtonElement>("button[class*='torn-btn']", row, true) : null;
			const input = row ? findElement<HTMLInputElement>("input[type='text']", row, true) : null;
			if (!button || !input) continue;

			const headroom = gymsData.type === "success" ? gymsData.missing[battleStat] + gymsData.available[battleStat] : Infinity;
			const trains = Number.parseInt(input.value, 10) || 0;
			const actualTrains = gym ? getActualTrainCount(trains, energy, gym.energy_cost) : 0;

			if (!enabled || !gym || !Number.isFinite(headroom) || actualTrains <= 0) {
				// Zero trains (or no energy) is already disabled by Torn; don't override its state.
				apply(button, false, "", enabled && !!gym && (trains <= 0 || energy < gym.energy_cost));
				continue;
			}

			const statKey = battleStat.toLowerCase() as StatKey;
			const multiplier = perksAvailable ? gymPerkMultiplier(Object.values(userdata.perks).flat(), statKey) : 1;
			const gain = estimateGymGains(stats[battleStat], happy, gym.modifiers[statKey], gym.energy_cost, actualTrains, multiplier, statKey).total;

			apply(button, gain > headroom, `Training this would break your specialist gym requirement (allowed gain: ${formatNumber(headroom)}).`);
		}
	}

	function dispose() {
		clearTimeout(timer);
		timer = undefined;
		stopListening();

		for (const button of buttons) {
			const guard = guards.get(button);
			guard?.observer.disconnect();

			if (guard?.applied) button.disabled = false;
			button.title = guard?.originalTitle ?? "";
		}

		buttons.clear();
	}

	return { refresh, dispose };
}

export type TrainLimitGuard = ReturnType<typeof createTrainLimitGuard>;
