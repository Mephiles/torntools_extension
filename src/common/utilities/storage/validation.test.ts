import { describe, expect, test } from "bun:test";
import { isEnumArray, isEnumValue } from "@common/utilities/storage/validation.ts";

enum TestEnum {
	FIRST = "FIRST",
	SECOND = "SECOND",
}

describe("isEnumValue", () => {
	test("accepts values of the enum", () => {
		expect(isEnumValue(TestEnum, TestEnum.FIRST)).toBe(true);
	});

	test("rejects values outside the enum", () => {
		expect(isEnumValue(TestEnum, "THIRD")).toBe(false);
		expect(isEnumValue(TestEnum, 1)).toBe(false);
		expect(isEnumValue(TestEnum, null)).toBe(false);
	});
});

describe("isEnumArray", () => {
	test("accepts arrays of enum values", () => {
		expect(isEnumArray(TestEnum, [TestEnum.FIRST, TestEnum.SECOND])).toBe(true);
		expect(isEnumArray(TestEnum, [])).toBe(true);
	});

	test("rejects arrays containing anything else", () => {
		expect(isEnumArray(TestEnum, [TestEnum.FIRST, "THIRD"])).toBe(false);
	});

	test("rejects non-arrays", () => {
		expect(isEnumArray(TestEnum, TestEnum.FIRST)).toBe(false);
		expect(isEnumArray(TestEnum, null)).toBe(false);
	});
});
