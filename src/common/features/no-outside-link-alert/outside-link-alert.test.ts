import { describe, expect, it } from "bun:test";
import { shouldBypassOutsideLinkConfirm } from "./outside-link-alert.ts";

describe("shouldBypassOutsideLinkConfirm", () => {
	it("bypasses the outside link warning", () => {
		expect(shouldBypassOutsideLinkConfirm("This link leads outside Torn. Are you sure you want to continue?")).toBe(true);
	});

	it("bypasses an empty message", () => {
		expect(shouldBypassOutsideLinkConfirm()).toBe(true);
		expect(shouldBypassOutsideLinkConfirm("")).toBe(true);
	});

	it("keeps other confirmations", () => {
		expect(shouldBypassOutsideLinkConfirm("Are you sure you want to spend $1,000,000?")).toBe(false);
	});
});
