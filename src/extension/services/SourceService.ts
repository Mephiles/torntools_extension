import { logger } from "@common/utilities/logging/logger.ts";
import type { FrameContext } from "@common/utilities/logging/remote-logging-transport.ts";
import { SourceMapConsumer } from "source-map";
import type { BasicSourceMapConsumer, NullableMappedPosition, RawSourceMap } from "source-map";

export interface SourceLocation {
	rawPath: string;
	path: string;
	file: string;
	line: number;
	column: number;
}

export class SourceService {
	private static readonly CHROME_METHOD_STACK_LINE =
		/^\s*at (?<method>.*) \(chrome-extension:\/\/.*\/content-scripts\/extension\.js:(?<line>\d+):(?<column>\d+)\)$/;
	private static readonly CHROME_STACK_LINE = /^\s*at chrome-extension:\/\/.*\/content-scripts\/extension\.js:(?<line>\d+):(?<column>\d+)$/;
	private static readonly FIREFOX_METHOD_STACK_LINE = /^(?<method>.+)@moz-extension:\/\/.*\/content-scripts\/extension\.js:(?<line>\d+):(?<column>\d+)$/;
	private static readonly FIREFOX_STACK_LINE = /^@moz-extension:\/\/.*\/content-scripts\/extension\.js:(?<line>\d+):(?<column>\d+)$/;

	private sourceMapConsumer: BasicSourceMapConsumer | null = null;
	/** Raw sourcemap source by the cleaned path used in mapped stack frames. */
	private readonly sourcePaths = new Map<string, string>();

	constructor() {
		this.initializeSourceMap().catch(logger.error);
	}

	private async initializeSourceMap() {
		// Initialize the WASM module first
		SourceMapConsumer.initialize({
			"lib/mappings.wasm": "https://unpkg.com/source-map@0.8.0/lib/mappings.wasm",
		});

		// @ts-expect-error SourceMaps aren't included in the automatic typing
		const name = browser.runtime.getURL("/content-scripts/extension.js.map");
		const content: RawSourceMap = await fetch(name).then((res) => res.json());

		this.sourceMapConsumer = await new SourceMapConsumer(content);
		for (const source of this.sourceMapConsumer.sources) {
			this.sourcePaths.set(SourceService.cleanPath(source), source);
		}
	}

	mappedStack(stack?: string) {
		if (!stack) return "";
		if (!this.sourceMapConsumer) return stack;

		return stack
			.split("\n")
			.map((stackLine) => {
				const generatedFrame = SourceService.parseGeneratedSourceStackFrame(stackLine);
				if (!generatedFrame) return stackLine;

				const location = this.fromSource(generatedFrame.line, generatedFrame.column);
				if (!location) return stackLine;

				return SourceService.formatMappedStackFrame(generatedFrame, location);
			})
			.join("\n");
	}

	/** The lines around a mapped location, read from the sourcemap's embedded sources. */
	sourceContext(path: string, line: number): FrameContext | null {
		const rawSource = this.sourcePaths.get(path);
		if (!rawSource) return null;

		return SourceService.sourceContextFor(this.sourceMapConsumer?.sourceContentFor(rawSource, true) ?? null, line);
	}

	static sourceContextFor(content: string | null, line: number): FrameContext | null {
		if (content === null) return null;

		const lines = content.split(/\r?\n/);
		if (line < 1 || line > lines.length) return null;

		return {
			context_line: lines[line - 1],
			pre_context: lines.slice(Math.max(0, line - 6), line - 1),
			post_context: lines.slice(line, line + 5),
		};
	}

	fromSource(line: number, column: number): SourceLocation | null {
		if (line <= 0) return null;
		if (!this.sourceMapConsumer) return null;

		const position = this.sourceMapConsumer.originalPositionFor({ line, column });

		return SourceService.convertSourceLocation(position);
	}

	static parseGeneratedSourceStackFrame(stackLine: string): { method: string | null; line: number; column: number } | null {
		const chromeMethodFrame = stackLine.match(SourceService.CHROME_METHOD_STACK_LINE);
		if (chromeMethodFrame) {
			return SourceService.convertStackFrameGroups(chromeMethodFrame.groups!);
		}

		const chromeFrame = stackLine.match(SourceService.CHROME_STACK_LINE);
		if (chromeFrame) {
			return SourceService.convertStackFrameGroups(chromeFrame.groups!);
		}

		const firefoxMethodFrame = stackLine.match(SourceService.FIREFOX_METHOD_STACK_LINE);
		if (firefoxMethodFrame) {
			return SourceService.convertStackFrameGroups(firefoxMethodFrame.groups!);
		}

		const firefoxFrame = stackLine.match(SourceService.FIREFOX_STACK_LINE);
		if (firefoxFrame) {
			return SourceService.convertStackFrameGroups(firefoxFrame.groups!);
		}

		return null;
	}

	private static convertStackFrameGroups(groups: Record<string, string>): { method: string | null; line: number; column: number } | null {
		if (!groups.line || !groups.column) return null;

		return {
			method: groups.method ?? null,
			line: parseInt(groups.line, 10),
			column: parseInt(groups.column, 10),
		};
	}

	static formatMappedStackFrame(frame: { method: string | null }, location: SourceLocation): string {
		const mappedLocation = `${location.path}:${location.line}:${location.column}`;
		if (frame.method) return `    at ${frame.method} (${mappedLocation})`;

		return `    at ${mappedLocation}`;
	}

	static convertSourceLocation(raw: NullableMappedPosition): SourceLocation | null {
		if (raw.source === null || raw.line === null || raw.column === null) return null;

		const splitPath = raw.source.split("/");

		return {
			rawPath: raw.source,
			path: SourceService.cleanPath(raw.source),
			file: splitPath.at(-1)!,
			line: raw.line,
			column: raw.column,
		};
	}

	private static cleanPath(source: string): string {
		return `/${source
			.split("/")
			.filter((part) => part !== "..")
			.join("/")}`;
	}
}

let sourceService: SourceService | null = null;

export function getSourceService(): SourceService {
	sourceService ??= new SourceService();
	return sourceService;
}
