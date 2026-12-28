import { describe, expect, it } from "bun:test";
import { getActualTrainCount } from "./train-limit.ts";

describe("getActualTrainCount", () => {
	it("caps the requested trains by available energy", () => {
		expect(getActualTrainCount(100, 100, 25)).toBe(4);
	});
	it("keeps the requested trains when energy is sufficient", () => {
		expect(getActualTrainCount(2, 100, 25)).toBe(2);
	});
	it("returns zero without trains or energy", () => {
		expect(getActualTrainCount(0, 100, 25)).toBe(0);
		expect(getActualTrainCount(100, 10, 25)).toBe(0);
	});
});
