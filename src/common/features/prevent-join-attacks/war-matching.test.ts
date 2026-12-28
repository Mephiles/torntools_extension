import { describe, expect, test } from "bun:test";
import type { FactionWars } from "tornapi-typescript";
import { isFightingFaction } from "./war-matching.ts";

const NOW = 1_700_000_000_000;
const NOW_SECONDS = NOW / 1000;
const ALL = { ranked: true, territory: true, raids: true };
const OPPONENTS = [{ id: 1 }, { id: 2 }];

function war(times: { start: number; end: number | null }, factions = OPPONENTS) {
	return { ...times, factions } as any;
}

function wars(partial: Partial<FactionWars>): FactionWars {
	return { ranked: null, raids: [], territory: [], ...partial };
}

describe("isFightingFaction", () => {
	test("matches the opponent in an ongoing ranked war", () => {
		const data = wars({ ranked: war({ start: NOW_SECONDS - 60, end: null }) });

		expect(isFightingFaction(data, 2, ALL, NOW)).toBe(true);
		expect(isFightingFaction(data, 3, ALL, NOW)).toBe(false);
	});

	test("does not match a ranked war that has not started or has ended", () => {
		const upcoming = wars({ ranked: war({ start: NOW_SECONDS + 60, end: null }) });
		const ended = wars({ ranked: war({ start: NOW_SECONDS - 120, end: NOW_SECONDS - 60 }) });

		expect(isFightingFaction(upcoming, 2, ALL, NOW)).toBe(false);
		expect(isFightingFaction(ended, 2, ALL, NOW)).toBe(false);
	});

	test("matches opponents in ongoing territory wars and raids", () => {
		const data = wars({
			territory: [war({ start: NOW_SECONDS - 60, end: null })],
			raids: [war({ start: NOW_SECONDS - 60, end: null }, [{ id: 1 }, { id: 3 }])],
		});

		expect(isFightingFaction(data, 2, ALL, NOW)).toBe(true);
		expect(isFightingFaction(data, 3, ALL, NOW)).toBe(true);
		expect(isFightingFaction(data, 4, ALL, NOW)).toBe(false);
	});

	test("only matches the wars that are still running", () => {
		const data = wars({
			territory: [war({ start: NOW_SECONDS - 120, end: NOW_SECONDS - 60 })],
			raids: [war({ start: NOW_SECONDS + 60, end: null })],
		});

		expect(isFightingFaction(data, 2, ALL, NOW)).toBe(false);
	});

	test("ignores war types that are switched off", () => {
		const data = wars({
			ranked: war({ start: NOW_SECONDS - 60, end: null }),
			territory: [war({ start: NOW_SECONDS - 60, end: null })],
			raids: [war({ start: NOW_SECONDS - 60, end: null })],
		});

		expect(isFightingFaction(data, 2, { ranked: true, territory: false, raids: false }, NOW)).toBe(true);
		expect(isFightingFaction(data, 2, { ranked: false, territory: false, raids: false }, NOW)).toBe(false);
	});
});
