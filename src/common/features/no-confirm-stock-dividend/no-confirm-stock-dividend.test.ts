import { describe, expect, it } from "bun:test";
import { getDividendStatus, getDividendTabLabel } from "./no-confirm-stock-dividend.ts";

describe("getDividendStatus", () => {
	it("counts the days left until the next dividend", () => {
		expect(getDividendStatus({ progress: { total: 7, current: 0 } })).toBe("Ready in 7 days");
		expect(getDividendStatus({ progress: { total: 7, current: 5 } })).toBe("Ready in 2 days");
	});

	it("never counts below zero", () => {
		expect(getDividendStatus({ progress: { total: 7, current: 8 } })).toBe("Ready in 0 days");
	});
});

describe("getDividendTabLabel", () => {
	it("matches Torn's tab label", () => {
		expect(getDividendTabLabel("2x Drug Packs", "Ready in 7 days")).toBe("Dividend: 2x Drug Packs. Status: Ready in 7 days");
	});
});
