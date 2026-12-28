import { describe, expect, it } from "bun:test";
import { findBetterGym } from "./gym-switch-gym.ts";
import type { AvailableGym } from "./gym-switch-gym.ts";

function gym(id: number, energyCost: number, dots: Partial<Record<"strength" | "defense" | "speed" | "dexterity", number>>): AvailableGym {
	return { id, name: `Gym ${id}`, energyCost, dots: { strength: 0, defense: 0, speed: 0, dexterity: 0, ...dots } };
}

describe("findBetterGym", () => {
	it("switches to the gym with the most dots for the stat", () => {
		const gyms = [gym(1, 10, { strength: 7 }), gym(2, 50, { strength: 8 }), gym(3, 10, { strength: 6 })];
		expect(findBetterGym("strength", gyms, 1)?.id).toBe(2);
	});

	it("stays in the current gym when another gym only ties", () => {
		const gyms = [gym(1, 10, { speed: 8 }), gym(2, 5, { speed: 8 })];
		expect(findBetterGym("speed", gyms, 1)).toBeNull();
	});

	it("prefers the cheaper train when two gyms tie and neither is current", () => {
		const gyms = [gym(1, 10, { defense: 6 }), gym(2, 50, { defense: 8 }), gym(3, 25, { defense: 8 })];
		expect(findBetterGym("defense", gyms, 1)?.id).toBe(3);
	});

	it("switches away from a gym that cannot train the stat", () => {
		const gyms = [gym(25, 25, { defense: 7.5, dexterity: 7.5 }), gym(16, 10, { strength: 6 })];
		expect(findBetterGym("strength", gyms, 25)?.id).toBe(16);
	});

	it("never picks a gym that has no dots for the stat", () => {
		const gyms = [gym(1, 10, { strength: 5 }), gym(27, 50, { speed: 8 })];
		expect(findBetterGym("strength", gyms, 1)).toBeNull();
	});

	it("returns nothing when no available gym trains the stat", () => {
		expect(findBetterGym("dexterity", [gym(27, 50, { strength: 8 })], 27)).toBeNull();
	});

	it("returns nothing when the current gym is not among the available gyms", () => {
		expect(findBetterGym("strength", [gym(1, 10, { strength: 5 })], 2)).toBeNull();
	});
});
