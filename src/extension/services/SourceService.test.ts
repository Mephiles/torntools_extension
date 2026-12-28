import { describe, expect, it } from "bun:test";
import { SourceService } from "./SourceService.ts";

const location = {
	rawPath: "../extension/features/example.ts",
	path: "/extension/features/example.ts",
	file: "example.ts",
	line: 12,
	column: 34,
};

describe("SourceService", () => {
	describe("parseGeneratedSourceStackFrame", () => {
		it("should parse Chrome stack frames with methods", () => {
			expect(
				SourceService.parseGeneratedSourceStackFrame("    at runFeature (chrome-extension://<torntools-uuid>/content-scripts/extension.js:123:45)"),
			).toEqual({
				method: "runFeature",
				line: 123,
				column: 45,
			});
		});

		it("should parse Chrome stack frames without methods", () => {
			expect(SourceService.parseGeneratedSourceStackFrame("    at chrome-extension://<torntools-uuid>/content-scripts/extension.js:123:45")).toEqual({
				method: null,
				line: 123,
				column: 45,
			});
		});

		it("should parse Firefox stack frames with methods", () => {
			expect(SourceService.parseGeneratedSourceStackFrame("runFeature@moz-extension://<torntools-uuid>/content-scripts/extension.js:123:45")).toEqual({
				method: "runFeature",
				line: 123,
				column: 45,
			});
		});

		it("should parse Firefox stack frames without methods", () => {
			expect(SourceService.parseGeneratedSourceStackFrame("@moz-extension://<torntools-uuid>/content-scripts/extension.js:123:45")).toEqual({
				method: null,
				line: 123,
				column: 45,
			});
		});

		it("should ignore non-extension stack frames", () => {
			expect(SourceService.parseGeneratedSourceStackFrame("    at runFeature (https://example.com/script.js:123:45)")).toBeNull();
		});
	});

	describe("formatMappedStackFrame", () => {
		it("should format frames with methods", () => {
			expect(SourceService.formatMappedStackFrame({ method: "runFeature" }, location)).toBe("    at runFeature (/extension/features/example.ts:12:34)");
		});

		it("should format frames without methods", () => {
			expect(SourceService.formatMappedStackFrame({ method: null }, location)).toBe("    at /extension/features/example.ts:12:34");
		});
	});

	describe("sourceContextFor", () => {
		const content = Array.from({ length: 12 }, (_, i) => `line ${i + 1}`).join("\n");

		it("should return the line with five lines on either side", () => {
			expect(SourceService.sourceContextFor(content, 7)).toEqual({
				context_line: "line 7",
				pre_context: ["line 2", "line 3", "line 4", "line 5", "line 6"],
				post_context: ["line 8", "line 9", "line 10", "line 11", "line 12"],
			});
		});

		it("should stop at the start and end of the file", () => {
			expect(SourceService.sourceContextFor(content, 2)).toEqual({
				context_line: "line 2",
				pre_context: ["line 1"],
				post_context: ["line 3", "line 4", "line 5", "line 6", "line 7"],
			});
			expect(SourceService.sourceContextFor(content, 12)).toMatchObject({
				pre_context: ["line 7", "line 8", "line 9", "line 10", "line 11"],
				post_context: [],
			});
		});

		it("should return null without content or with a line outside the file", () => {
			expect(SourceService.sourceContextFor(null, 1)).toBeNull();
			expect(SourceService.sourceContextFor(content, 0)).toBeNull();
			expect(SourceService.sourceContextFor(content, 13)).toBeNull();
		});
	});

	describe("convertSourceLocation", () => {
		it("should convert source-map positions to source locations", () => {
			expect(
				SourceService.convertSourceLocation({
					source: "../extension/features/example.ts",
					line: 12,
					column: 34,
					name: null,
				}),
			).toEqual(location);
		});

		it("should return null for unmapped positions", () => {
			expect(
				SourceService.convertSourceLocation({
					source: null,
					line: null,
					column: null,
					name: null,
				}),
			).toBeNull();
		});
	});
});
