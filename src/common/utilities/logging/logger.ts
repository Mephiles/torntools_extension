export type LogLevel = "error" | "warn" | "info" | "debug";

/** Where a log call ends up: `local` is the browser console, `remote` is the registered log sink. */
export type LogDestination = "local" | "remote";

const DEFAULT_DESTINATIONS: readonly LogDestination[] = ["local", "remote"];
const LEVEL_PRIORITY: Record<LogLevel, number> = { error: 0, warn: 1, info: 2, debug: 3 };
const DEFAULT_LEVEL: LogLevel = typeof __TT_ENV__ !== "undefined" && __TT_ENV__ === "development" ? "debug" : "warn";
const USERSCRIPT_NAME_PREFIX = "TORN: TornTools - ";

export interface LogSinkEvent {
	level: "warn" | "error";
	section: string | null;
	args: unknown[];
	timestamp: number;
}

export type LogSink = (event: LogSinkEvent) => void;

let currentLevel: LogLevel = DEFAULT_LEVEL;
let logSink: LogSink | null = null;

export function setLogSink(sink: LogSink | null): void {
	logSink = sink;
}

export function isLogLevel(value: unknown): value is LogLevel {
	return value === "error" || value === "warn" || value === "info" || value === "debug";
}

export function setLogLevel(level: unknown): void {
	currentLevel = isLogLevel(level) ? level : DEFAULT_LEVEL;
}

export function getLogLevel(): LogLevel {
	return currentLevel;
}

function isEnabled(level: LogLevel): boolean {
	return LEVEL_PRIORITY[level] <= LEVEL_PRIORITY[currentLevel];
}

function getContextLabel(section: string | null): string {
	const parts = ["TornTools"];

	const scriptName = getUserscriptName();
	if (scriptName) parts.push(scriptName);
	if (section) parts.push(section);

	return `[${parts.join(" - ")}]`;
}

function getUserscriptName(): string | null {
	if (typeof __TT_SCRIPT_NAME__ !== "undefined") {
		return __TT_SCRIPT_NAME__.startsWith(USERSCRIPT_NAME_PREFIX) ? __TT_SCRIPT_NAME__.slice(USERSCRIPT_NAME_PREFIX.length) : __TT_SCRIPT_NAME__;
	}

	try {
		if (typeof GM === "undefined") return null;

		const name = GM.info?.script?.name;
		if (typeof name !== "string") return null;

		return name.startsWith(USERSCRIPT_NAME_PREFIX) ? name.slice(USERSCRIPT_NAME_PREFIX.length) : name;
	} catch {
		return null;
	}
}

function withPrefix(section: string | null, args: unknown[]): unknown[] {
	const [first, ...rest] = args;
	if (typeof first === "string") return [`${getContextLabel(section)} ${first}`, ...rest];

	return [getContextLabel(section), ...args];
}

interface LoggerOptions {
	section: string | null;
	force: boolean;
	prefix: boolean;
	destinations: readonly LogDestination[];
	remoteContext?: unknown;
}

function write(
	level: LogLevel,
	method: "error" | "warn" | "log" | "debug",
	{ section, force, prefix, destinations, remoteContext }: LoggerOptions,
	args: unknown[],
): void {
	if (destinations.includes("remote") && (level === "warn" || level === "error") && logSink) {
		try {
			const allArgs = remoteContext === undefined ? args : [...args, remoteContext];

			logSink({ level, section, args: allArgs, timestamp: Date.now() });
		} catch {
			// A broken sink must never break logging.
		}
	}

	if (!destinations.includes("local")) return;
	if (!force && !isEnabled(level)) return;

	console[method](...(prefix ? withPrefix(section, args) : args));
}

function createLogger(options: LoggerOptions): Logger {
	return {
		error: (...args: unknown[]) => write("error", "error", options, args),
		warn: (...args: unknown[]) => write("warn", "warn", options, args),
		info: (...args: unknown[]) => write("info", "log", options, args),
		debug: (...args: unknown[]) => write("debug", "debug", options, args),
		withSection: (section: string) => createLogger({ ...options, section }),
		withoutPrefix: () => createLogger({ ...options, prefix: false }),
		withRemoteContext: (remoteContext: unknown) => createLogger({ ...options, remoteContext }),
		to: (...destinations: LogDestination[]) => createLogger({ ...options, destinations }),
		get force() {
			return createLogger({ ...options, force: true });
		},
	};
}

export interface Log {
	error(...args: unknown[]): void;
	warn(...args: unknown[]): void;
	info(...args: unknown[]): void;
	debug(...args: unknown[]): void;
}

export interface Logger extends Log {
	/** Returns a logger that appends the given section to the prefix. */
	withSection(section: string): Logger;

	/** Returns a logger that writes its arguments without the `[TornTools - ...]` prefix. */
	withoutPrefix(): Logger;

	/**
	 * Returns a logger whose calls bypass the log level filter and are always emitted, e.g. `logger.force.info(...)`.
	 * Composes with sections: `logger.withSection("FeatureManager").force.info(...)`.
	 */
	readonly force: Logger;

	/**
	 * Returns a logger that writes only to the given destinations, replacing the current ones.
	 * `logger.to("local")` keeps a call in the console without forwarding it to the log sink.
	 * Composes with sections, `force` and `to`: `logger.withSection("FeatureManager").to("local").warn(...)`.
	 */
	to(...destinations: LogDestination[]): Logger;

	/**
	 * Returns a logger that appends the given context to remote sink events only, without changing console output.
	 * Composes with sections, `force` and `remote`: `logger.withSection("FeatureManager").withRemoteContext(context).error(...)`.
	 */
	withRemoteContext(context: unknown): Logger;
}

export const logger: Logger = createLogger({ section: null, force: false, prefix: true, destinations: DEFAULT_DESTINATIONS });
