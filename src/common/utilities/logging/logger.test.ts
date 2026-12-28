import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { noop } from "@common/utilities/utilities.ts";
import { getLogLevel, isLogLevel, logger, setLogLevel, setLogSink } from "./logger.ts";
import type { LogSinkEvent } from "./logger.ts";

function captureConsole() {
	return {
		log: spyOn(console, "log").mockImplementation(noop),
		warn: spyOn(console, "warn").mockImplementation(noop),
		error: spyOn(console, "error").mockImplementation(noop),
		debug: spyOn(console, "debug").mockImplementation(noop),
	};
}

describe("logger", () => {
	afterEach(() => {
		setLogLevel("warn");
		setLogSink(null);
		mock.restore();
	});

	describe("context label", () => {
		afterEach(() => {
			delete (globalThis as any).__TT_SCRIPT_NAME__;
			delete (globalThis as any).GM;
		});

		it("should prefer the build-time script name", () => {
			const spies = captureConsole();
			setLogLevel("debug");
			(globalThis as any).__TT_SCRIPT_NAME__ = "TORN: TornTools - Test Script BETA";

			logger.info("hello");

			expect(spies.log).toHaveBeenCalledWith("[TornTools - Test Script BETA] hello");
		});
	});

	describe("log sink", () => {
		it("should forward warnings and errors regardless of the local log level", () => {
			const sink = mock((_event: LogSinkEvent) => {});
			setLogSink(sink);
			setLogLevel("error");

			logger.warn("warning");
			logger.error("error");
			logger.info("info");
			logger.debug("debug");

			expect(sink).toHaveBeenCalledTimes(2);
			expect(sink.mock.calls[0][0]).toMatchObject({ level: "warn", section: null, args: ["warning"] });
			expect(sink.mock.calls[1][0]).toMatchObject({ level: "error", section: null, args: ["error"] });
		});

		it("should pass the section to the sink", () => {
			const sink = mock((_event: LogSinkEvent) => {});
			setLogSink(sink);

			logger.withSection("Feature").warn("warning");

			expect(sink).toHaveBeenCalledWith(expect.objectContaining({ section: "Feature", level: "warn" }));
		});

		it("should not let a broken sink break logging", () => {
			const spies = captureConsole();
			setLogSink(() => {
				throw new Error("sink failed");
			});

			logger.error("still logged");

			expect(spies.error).toHaveBeenCalledTimes(1);
		});

		it("should add context to remote logs without changing console output", () => {
			const spies = captureConsole();
			const sink = mock((_event: LogSinkEvent) => {});
			setLogSink(sink);

			logger.withSection("Feature").withRemoteContext({ filename: "x.js", lineno: 1 }).error("boom");

			expect(sink).toHaveBeenCalledWith(expect.objectContaining({ level: "error", section: "Feature", args: ["boom", { filename: "x.js", lineno: 1 }] }));
			expect(spies.error).toHaveBeenCalledWith("[TornTools - Feature] boom");
		});
	});

	describe("destinations", () => {
		it("should write to the console and the sink by default", () => {
			const spies = captureConsole();
			const sink = mock((_event: LogSinkEvent) => {});
			setLogSink(sink);

			logger.warn("warning");

			expect(spies.warn).toHaveBeenCalledWith("[TornTools] warning");
			expect(sink).toHaveBeenCalledTimes(1);
		});

		it("should keep local-only logs out of the sink", () => {
			const spies = captureConsole();
			const sink = mock((_event: LogSinkEvent) => {});
			setLogSink(sink);

			logger.to("local").warn("warning");
			logger.to("local").error("error");

			expect(sink).not.toHaveBeenCalled();
			expect(spies.warn).toHaveBeenCalledTimes(1);
			expect(spies.error).toHaveBeenCalledTimes(1);
		});

		it("should allow both destinations explicitly", () => {
			captureConsole();
			const sink = mock((_event: LogSinkEvent) => {});
			setLogSink(sink);

			logger.to("local", "remote").error("error");

			expect(sink).toHaveBeenCalledTimes(1);
		});

		it("should emit nothing without destinations", () => {
			const spies = captureConsole();
			const sink = mock((_event: LogSinkEvent) => {});
			setLogSink(sink);
			setLogLevel("debug");

			logger.to().error("error");
			logger.to().force.info("forced");

			expect(sink).not.toHaveBeenCalled();
			expect(spies.error).not.toHaveBeenCalled();
			expect(spies.log).not.toHaveBeenCalled();
		});

		it("should replace the destinations instead of adding to them", () => {
			const spies = captureConsole();
			const sink = mock((_event: LogSinkEvent) => {});
			setLogSink(sink);

			logger.to("remote").to("local").warn("warning");

			expect(sink).not.toHaveBeenCalled();
			expect(spies.warn).toHaveBeenCalledTimes(1);
		});

		it("should still respect the log level for local", () => {
			const spies = captureConsole();
			setLogLevel("error");

			logger.to("local").warn("warning");

			expect(spies.warn).not.toHaveBeenCalled();
		});

		it("should let force bypass the level filter for local", () => {
			const spies = captureConsole();
			setLogLevel("error");

			logger.to("local").force.info("forced");

			expect(spies.log).toHaveBeenCalledWith("[TornTools] forced");
		});

		it("should not let force forward info to the sink", () => {
			const sink = mock((_event: LogSinkEvent) => {});
			setLogSink(sink);

			logger.force.info("forced");

			expect(sink).not.toHaveBeenCalled();
		});

		it("should compose with sections", () => {
			const spies = captureConsole();
			const sink = mock((_event: LogSinkEvent) => {});
			setLogSink(sink);

			logger.withSection("Feature").to("local").error("boom");

			expect(spies.error).toHaveBeenCalledWith("[TornTools - Feature] boom");
			expect(sink).not.toHaveBeenCalled();
		});
	});

	describe("isLogLevel", () => {
		it("should accept known levels", () => {
			expect(isLogLevel("error")).toBe(true);
			expect(isLogLevel("warn")).toBe(true);
			expect(isLogLevel("info")).toBe(true);
			expect(isLogLevel("debug")).toBe(true);
		});

		it("should reject unknown levels", () => {
			expect(isLogLevel("trace")).toBe(false);
			expect(isLogLevel(undefined)).toBe(false);
			expect(isLogLevel(5)).toBe(false);
		});
	});

	describe("setLogLevel", () => {
		it("should default to warn", () => {
			setLogLevel(undefined);
			expect(getLogLevel()).toBe("warn");
		});

		it("should ignore invalid levels", () => {
			setLogLevel("nonsense");
			expect(getLogLevel()).toBe("warn");
		});

		it("should accept valid levels", () => {
			setLogLevel("debug");
			expect(getLogLevel()).toBe("debug");
		});
	});

	describe("level filtering", () => {
		it("should only emit the selected severity and above", () => {
			const spies = captureConsole();
			setLogLevel("warn");

			logger.debug("d");
			logger.info("i");
			logger.warn("w");
			logger.error("e");

			expect(spies.debug).not.toHaveBeenCalled();
			expect(spies.log).not.toHaveBeenCalled();
			expect(spies.warn).toHaveBeenCalledTimes(1);
			expect(spies.error).toHaveBeenCalledTimes(1);
		});

		it("should emit everything at debug level", () => {
			const spies = captureConsole();
			setLogLevel("debug");

			logger.debug("d");
			logger.info("i");
			logger.warn("w");
			logger.error("e");

			expect(spies.debug).toHaveBeenCalledTimes(1);
			expect(spies.log).toHaveBeenCalledTimes(1);
			expect(spies.warn).toHaveBeenCalledTimes(1);
			expect(spies.error).toHaveBeenCalledTimes(1);
		});

		it("should only emit errors at error level", () => {
			const spies = captureConsole();
			setLogLevel("error");

			logger.debug("d");
			logger.info("i");
			logger.warn("w");
			logger.error("e");

			expect(spies.debug).not.toHaveBeenCalled();
			expect(spies.log).not.toHaveBeenCalled();
			expect(spies.warn).not.toHaveBeenCalled();
			expect(spies.error).toHaveBeenCalledTimes(1);
		});
	});

	describe("formatting", () => {
		it("should prefix the first string argument", () => {
			const spies = captureConsole();
			setLogLevel("debug");

			logger.error("boom", new Error("x"));

			expect(spies.error).toHaveBeenCalledWith("[TornTools] boom", expect.any(Error));
		});

		it("should add the prefix as its own argument for non-string first arguments", () => {
			const spies = captureConsole();
			setLogLevel("debug");

			const error = new Error("x");
			logger.error(error);

			expect(spies.error).toHaveBeenCalledWith("[TornTools]", error);
		});

		it("should work as a direct callback", async () => {
			const spies = captureConsole();
			setLogLevel("debug");

			const error = new Error("x");
			await Promise.reject(error).catch(logger.error);

			expect(spies.error).toHaveBeenCalledWith("[TornTools]", error);
		});
	});

	describe("sections", () => {
		it("should append the section to the prefix", () => {
			const spies = captureConsole();
			setLogLevel("debug");

			logger.withSection("FeatureManager").info("Registered new feature.");

			expect(spies.log).toHaveBeenCalledWith("[TornTools - FeatureManager] Registered new feature.");
		});

		it("should not affect the base logger", () => {
			const spies = captureConsole();
			setLogLevel("debug");

			logger.withSection("FeatureManager").info("x");
			logger.info("y");

			expect(spies.log).toHaveBeenCalledWith("[TornTools] y");
		});

		it("should combine with the userscript name", () => {
			const spies = captureConsole();
			setLogLevel("debug");
			(globalThis as any).GM = { info: { script: { name: "TORN: TornTools - City Items" } } };

			try {
				logger.withSection("FeatureManager").warn("something");

				expect(spies.warn).toHaveBeenCalledWith("[TornTools - City Items - FeatureManager] something");
			} finally {
				delete (globalThis as any).GM;
			}
		});
	});

	describe("force", () => {
		it("should emit regardless of the log level", () => {
			const spies = captureConsole();
			setLogLevel("error");

			logger.force.info("forced");
			logger.force.debug("also forced");

			expect(spies.log).toHaveBeenCalledWith("[TornTools] forced");
			expect(spies.debug).toHaveBeenCalledWith("[TornTools] also forced");
		});

		it("should still respect the arguments and prefix", () => {
			const spies = captureConsole();
			setLogLevel("error");

			logger.force.warn("boom", new Error("x"));

			expect(spies.warn).toHaveBeenCalledWith("[TornTools] boom", expect.any(Error));
		});

		it("should compose with sections", () => {
			const spies = captureConsole();
			setLogLevel("error");

			logger.withSection("FeatureManager").force.info("forced");
			logger.force.withSection("FeatureManager").info("forced the other way");

			expect(spies.log).toHaveBeenCalledWith("[TornTools - FeatureManager] forced");
			expect(spies.log).toHaveBeenCalledWith("[TornTools - FeatureManager] forced the other way");
		});

		it("should omit the prefix when withoutPrefix is used", () => {
			const spies = captureConsole();
			setLogLevel("error");

			logger.withSection("FeatureManager").withoutPrefix().force.info("banner", "extra");

			expect(spies.log).toHaveBeenCalledWith("banner", "extra");
		});
	});
});
