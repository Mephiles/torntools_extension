import { describe, expect, it } from "bun:test";
import { TO_MILLIS } from "@common/utils/functions/utilities";
import { formatMuteRemaining, getMaxMuteAmount, isMuteActive, MAX_MUTE_DURATION, parseMuteDuration } from "./notification-mute";

describe("isMuteActive", () => {
	it("treats an unset mute as inactive", () => {
		expect(isMuteActive(null, 1000)).toBe(false);
		expect(isMuteActive(0, 1000)).toBe(false);
		expect(isMuteActive(undefined, 1000)).toBe(false);
	});

	it("is active until the timestamp passes", () => {
		expect(isMuteActive(1500, 1000)).toBe(true);
		expect(isMuteActive(1000, 1000)).toBe(false);
		expect(isMuteActive(500, 1000)).toBe(false);
	});
});

describe("formatMuteRemaining", () => {
	it("hides sub-second remainders", () => {
		expect(formatMuteRemaining(0)).toBe("");
		expect(formatMuteRemaining(999)).toBe("");
	});

	it("uses seconds, minutes and hours", () => {
		expect(formatMuteRemaining(TO_MILLIS.SECONDS * 43)).toBe("43s");
		expect(formatMuteRemaining(TO_MILLIS.MINUTES * 30)).toBe("30m");
		expect(formatMuteRemaining(TO_MILLIS.HOURS + TO_MILLIS.MINUTES * 12)).toBe("1h 12m");
	});

	it("supports multi-day mutes", () => {
		expect(formatMuteRemaining(TO_MILLIS.DAYS * 30)).toBe("30d");
	});
});

describe("parseMuteDuration", () => {
	it("rejects invalid amounts", () => {
		for (const value of ["", "0", "-1", "1.5", "abc"]) {
			expect(parseMuteDuration(value, "hours")).toBeNull();
		}
	});

	it("caps the total duration at 30 days", () => {
		expect(getMaxMuteAmount("hours")).toBe(720);
		expect(getMaxMuteAmount("minutes")).toBe(720 * 60);

		expect(parseMuteDuration("721", "hours")).toBeNull();
		expect(parseMuteDuration(String(720 * 60 + 1), "minutes")).toBeNull();
		expect(parseMuteDuration("720", "hours")).toBe(MAX_MUTE_DURATION);
		expect(parseMuteDuration(String(720 * 60), "minutes")).toBe(MAX_MUTE_DURATION);
	});

	it("converts the amount using the unit", () => {
		expect(parseMuteDuration("1", "hours")).toBe(TO_MILLIS.HOURS);
		expect(parseMuteDuration("90", "minutes")).toBe(TO_MILLIS.MINUTES * 90);
	});
});
