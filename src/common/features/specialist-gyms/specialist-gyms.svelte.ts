import { findElement } from "@common/utilities/dom/find-elements.ts";
import { filters, settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { toRecord } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";
import { mount, unmount } from "svelte";
import BattleStatInfo from "./battle-stat-info.svelte";
import type { BattleStat } from "./models/battle-stat.ts";
import { battleStats } from "./models/battle-stat.ts";
import type { SpecialGym } from "./models/special-gym.ts";
import SpecialistGymsBox from "./specialist-gyms-box.svelte";
import type { SpecialGymsCalcResult } from "./stats-calculations.ts";
import { calculateSpecialGymsData } from "./stats-calculations.ts";
import type { StatsWatcher } from "./stats-watcher.ts";
import { createStatsWatcher } from "./stats-watcher.ts";
import type { TrainLimitGuard } from "./train-limit.ts";
import { createTrainLimitGuard } from "./train-limit.ts";

function createGymContentManager(gymsDataFn: () => SpecialGymsCalcResult) {
	const propertiesContainer = findElement('[class*="gymContent___"] > [class*="properties___"]');
	const areasElementsMap = toRecord(battleStats, (statName) => [
		statName,
		findElement(`[class*="${statName.toLowerCase()}___"] > [class*="propertyContent___"]`, propertiesContainer),
	]);

	let statInfoComponentsMap: Partial<Record<BattleStat, unknown>> = {};

	for (const battleStat of battleStats) {
		statInfoComponentsMap[battleStat] = mount(BattleStatInfo, {
			target: areasElementsMap[battleStat],
			props: {
				get gymsData() {
					return gymsDataFn();
				},
				battleStat,
				marginTopPx: 5,
			},
		});
	}

	function dispose() {
		for (const statName of battleStats) {
			const component = statInfoComponentsMap[statName];

			if (component) {
				void unmount(component);
			}
		}

		statInfoComponentsMap = {};
	}

	return { dispose };
}

type GymContentManager = ReturnType<typeof createGymContentManager>;

let specialGymsInfo: unknown;
let statsWatcher: StatsWatcher;
let gymContentManager: GymContentManager | undefined;
let trainLimitGuard: TrainLimitGuard | undefined;

async function startFeature() {
	let selectedSpecialGym1 = $state(filters.gym.specialist1 as SpecialGym | "none");
	let selectedSpecialGym2 = $state(filters.gym.specialist2 as SpecialGym | "none");
	let stats = $state<Record<BattleStat, number> | undefined>(undefined);
	let gymsData = $derived.by(() => (stats ? calculateSpecialGymsData(stats, selectedSpecialGym1, selectedSpecialGym2) : undefined));

	statsWatcher = createStatsWatcher();

	statsWatcher.onChange((statsExist) => {
		if (statsExist) {
			stats = statsWatcher.readStats();

			trainLimitGuard =
				trainLimitGuard ??
				createTrainLimitGuard(
					() => stats!,
					() => gymsData!,
				);

			if (!specialGymsInfo && stats) {
				const root = findElement("#gymroot");

				specialGymsInfo = mount(SpecialistGymsBox, {
					target: root.parentElement!,
					anchor: root.nextSibling ?? undefined,
					props: {
						stats,
						get selectedSpecialGym1() {
							return selectedSpecialGym1;
						},
						set selectedSpecialGym1(value) {
							selectedSpecialGym1 = value;
							setTimeout(() => trainLimitGuard?.refresh(), 0);
						},
						get selectedSpecialGym2() {
							return selectedSpecialGym2;
						},
						set selectedSpecialGym2(value) {
							selectedSpecialGym2 = value;
							setTimeout(() => trainLimitGuard?.refresh(), 0);
						},
						get gymsData() {
							return gymsData!;
						},
					},
				});
			}

			gymContentManager = gymContentManager ?? createGymContentManager(() => gymsData!);
			trainLimitGuard.refresh();
		} else {
			unmount(specialGymsInfo as Parameters<typeof unmount>[0]);
			gymContentManager?.dispose();
			trainLimitGuard?.dispose();
			specialGymsInfo = undefined;
			gymContentManager = undefined;
			trainLimitGuard = undefined;
		}
	});
}

export default class SpecialistGymsFeature extends Feature {
	constructor() {
		super("Specialist Gyms", "gym");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.gym.specialist;
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys() {
		return ["settings.pages.gym.specialist"];
	}
}
