import { describe, expect, it } from "bun:test";
import { limitDeposit, limitWithdraw, parseAmount } from "./url-fill-amounts.ts";

const MILLION = 1_000_000;
const BILLION = 1_000_000_000;

describe("parseAmount", () => {
	it("reads a plain number", () => {
		expect(parseAmount("90000000")).toEqual({ type: "amount", value: 90 * MILLION });
	});

	it("reads thousands, millions and billions", () => {
		expect(parseAmount("1.5k")).toEqual({ type: "amount", value: 1500 });
		expect(parseAmount("900m")).toEqual({ type: "amount", value: 900 * MILLION });
		expect(parseAmount("900M")).toEqual({ type: "amount", value: 900 * MILLION });
		expect(parseAmount("1.5b")).toEqual({ type: "amount", value: 1_500 * MILLION });
		expect(parseAmount("2b")).toEqual({ type: "amount", value: 2 * BILLION });
	});

	it("ignores the formatting of a copied amount", () => {
		expect(parseAmount("$90,000,000")).toEqual({ type: "amount", value: 90 * MILLION });
		expect(parseAmount(" 900 m ")).toEqual({ type: "amount", value: 900 * MILLION });
	});

	it("reads everything that means the same as all", () => {
		expect(parseAmount("all")).toEqual({ type: "all" });
		expect(parseAmount("ALL")).toEqual({ type: "all" });
		expect(parseAmount("max")).toEqual({ type: "all" });
	});

	it("rejects what it can't read", () => {
		expect(parseAmount(null)).toBeNull();
		expect(parseAmount("")).toBeNull();
		expect(parseAmount("0")).toBeNull();
		expect(parseAmount("-5")).toBeNull();
		expect(parseAmount("abc")).toBeNull();
		expect(parseAmount("900x")).toBeNull();
		expect(parseAmount("900m500k")).toBeNull();
	});
});

describe("limitDeposit", () => {
	it("fills in what was asked for when there is room and cash", () => {
		expect(limitDeposit({ type: "amount", value: 900 * MILLION }, 2 * BILLION, 0, BILLION)).toEqual({
			amount: 900 * MILLION,
			wanted: 900 * MILLION,
			room: BILLION,
		});
	});

	it("stops at the cash on hand", () => {
		expect(limitDeposit({ type: "amount", value: 900 * MILLION }, 100 * MILLION, 0, BILLION)).toEqual({
			amount: 100 * MILLION,
			wanted: 900 * MILLION,
			room: BILLION,
		});
	});

	it("stops at the room left in the vault", () => {
		expect(limitDeposit({ type: "amount", value: 900 * MILLION }, 2 * BILLION, 500 * MILLION, BILLION)).toEqual({
			amount: 500 * MILLION,
			wanted: 900 * MILLION,
			room: 500 * MILLION,
		});
	});

	it("fills in nothing when the vault is full", () => {
		const deposit = limitDeposit({ type: "amount", value: 900 * MILLION }, 2 * BILLION, BILLION, BILLION);

		expect(deposit.amount).toBe(0);
		expect(deposit.room).toBe(0);
	});

	it("fills in the room left when asked for all", () => {
		expect(limitDeposit({ type: "all" }, 2 * BILLION, 800 * MILLION, BILLION).amount).toBe(200 * MILLION);
		expect(limitDeposit({ type: "all" }, 50 * MILLION, 0, BILLION).amount).toBe(50 * MILLION);
	});

	it("keeps a whole amount", () => {
		expect(limitDeposit({ type: "amount", value: 1.5 * MILLION }, 2 * BILLION, 0, BILLION).amount).toBe(1_500_000);
	});

	it("ignores a vault balance it couldn't read", () => {
		expect(limitDeposit({ type: "all" }, 300 * MILLION, Number.NaN, BILLION).amount).toBe(300 * MILLION);
	});

	it("ignores cash it couldn't read", () => {
		expect(limitDeposit({ type: "all" }, Number.NaN, 0, BILLION).amount).toBe(BILLION);
		expect(limitDeposit({ type: "amount", value: 900 * MILLION }, Number.NaN, 0, BILLION).amount).toBe(900 * MILLION);
	});
});

describe("limitWithdraw", () => {
	it("stops at what is stored in the vault", () => {
		expect(limitWithdraw({ type: "amount", value: 900 * MILLION }, 500 * MILLION)).toEqual({ amount: 500 * MILLION, wanted: 900 * MILLION });
	});

	it("takes everything when asked for all", () => {
		expect(limitWithdraw({ type: "all" }, 500 * MILLION)).toEqual({ amount: 500 * MILLION, wanted: 500 * MILLION });
	});

	it("takes nothing from an empty vault", () => {
		expect(limitWithdraw({ type: "all" }, 0).amount).toBe(0);
	});
});
