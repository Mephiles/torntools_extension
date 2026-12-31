import { describe, expect, it } from "bun:test";
import { isBeyondOffset, PRELOADER_IGNORE_OFFSET } from "./bazaar-item-highlight-distance.ts";

describe("bazaar item highlight preloader offset", () => {
	it("treats the preloader as ignorable only once it is at least the offset below the viewport", () => {
		expect(isBeyondOffset(100 + PRELOADER_IGNORE_OFFSET, 100)).toBe(true);
		expect(isBeyondOffset(100 + PRELOADER_IGNORE_OFFSET - 1, 100)).toBe(false);
		expect(isBeyondOffset(50, 100)).toBe(false);
	});
});
