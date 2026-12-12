export type GymStat = "strength" | "defense" | "speed" | "dexterity";

export interface AvailableGym {
	id: number;
	name: string;
	energyCost: number;
	dots: Record<GymStat, number>;
}

function beats(candidate: AvailableGym, incumbent: AvailableGym, stat: GymStat, currentGymId: number) {
	if (candidate.dots[stat] !== incumbent.dots[stat]) return candidate.dots[stat] > incumbent.dots[stat];

	// Equal dots: stay where we are, otherwise take the cheaper train.
	if (candidate.id === currentGymId) return true;
	if (incumbent.id === currentGymId) return false;

	return candidate.energyCost < incumbent.energyCost;
}

/** The gym to switch to for this stat, or null when the current gym trains it as well as anything else available. */
export function findBetterGym(stat: GymStat, gyms: AvailableGym[], currentGymId: number): AvailableGym | null {
	let best: AvailableGym | null = null;

	for (const gym of gyms) {
		if (gym.dots[stat] <= 0) continue;
		if (!best || beats(gym, best, stat, currentGymId)) best = gym;
	}

	if (!best) return null;

	const current = gyms.find((gym) => gym.id === currentGymId);
	if (!current || current.dots[stat] >= best.dots[stat]) return null;

	return best;
}
