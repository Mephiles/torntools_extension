import type { DeviceInfo } from "@common/utilities/compatibility/device.ts";
import type { SerializedLogEntry } from "./remote-logging-entry.ts";
import { createRemoteLoggingId } from "./remote-logging.ts";
import type { RemoteLoggingState } from "./remote-logging.ts";

export interface RemoteLogEnvironment {
	release: string;
	environment: string;
	device: DeviceInfo;
}

export interface FrameContext {
	context_line: string;
	pre_context: string[];
	post_context: string[];
}

export type FrameContextProvider = (frame: StackFrame) => FrameContext | null;

interface StackFrame {
	filename: string;
	function?: string;
	lineno: number;
	colno: number;
	in_app: boolean;
	context_line?: string;
	pre_context?: string[];
	post_context?: string[];
}

/** GlitchTip keeps every frame it is sent, so cap recursive stacks before they bloat the event. */
const MAX_STACK_FRAMES = 100;

export function getRemoteLoggingEnvelopeUrl(dsn: string): string {
	const url = new URL(dsn);
	const publicKey = url.username;
	const projectId = url.pathname.replace(/^\/+/, "").split("/")[0];

	return `${url.protocol}//${url.host}/api/${projectId}/envelope/?sentry_key=${encodeURIComponent(publicKey)}&sentry_version=7`;
}

export function createRemoteLoggingEvent(
	entry: SerializedLogEntry,
	state: RemoteLoggingState,
	environment: RemoteLogEnvironment,
	eventId = createEventId(),
	frameContext?: FrameContextProvider | null,
) {
	const page = entry.url ? getUrlPath(entry.url) : undefined;
	const { browser, os, device } = environment.device;
	const frames = entry.stack ? parseStackFrames(entry.stack).map((frame) => withFrameContext(frame, frameContext)) : [];

	return {
		event_id: eventId,
		timestamp: entry.timestamp / 1000,
		level: entry.level === "warn" ? "warning" : "error",
		platform: "javascript",
		logger: entry.section ?? "torntools",
		message: { formatted: entry.message },
		release: environment.release,
		environment: environment.environment,
		tags: {
			install_id: state.installId ?? "unknown",
			session_id: state.sessionId ?? "unknown",
			section: entry.section ?? "global",
			browser: browser.name,
			...(browser.major && { browser_version: browser.major }),
			os: os.name,
			...(os.version && { os_version: os.version }),
			device: device.type,
			...(page && { page }),
		},
		...(state.installId && { user: { id: state.installId } }),
		...(frames.length && {
			exception: {
				values: [{ type: entry.error?.name ?? "Error", value: entry.error?.message ?? entry.message, stacktrace: { frames } }],
			},
		}),
		extra: {
			...(entry.data && { data: entry.data }),
			...(!frames.length && entry.stack && { stack: entry.stack }),
			...(entry.url && { url: entry.url }),
			...entry.extraData,
		},
		contexts: {
			browser: { name: browser.name, ...(browser.version && { version: browser.version }) },
			os: { name: os.name, ...(os.version && { version: os.version }) },
			device: { type: device.type, ...(device.family && { family: device.family }), ...(device.model && { model: device.model }) },
		},
		sdk: { name: "torntools.remote-logging", version: "1" },
		...(entry.stack ? {} : { fingerprint: ["{{ default }}", entry.section ?? "torntools", entry.message] }),
	};
}

function withFrameContext(frame: StackFrame, provider?: FrameContextProvider | null): StackFrame {
	if (!provider) return frame;

	try {
		const context = provider(frame);
		return context ? { ...frame, ...context } : frame;
	} catch {
		return frame;
	}
}

/** Turns a V8 (`at fn (url:1:2)`) or Gecko (`fn@url:1:2`) stack into Sentry frames, oldest call first. */
function parseStackFrames(stack: string): StackFrame[] {
	return stack
		.split("\n")
		.map(parseStackFrame)
		.filter((frame): frame is StackFrame => frame !== null)
		.reverse()
		.slice(-MAX_STACK_FRAMES);
}

function parseStackFrame(rawLine: string): StackFrame | null {
	const line = rawLine.trim().replace(/^at /, "");

	let fn: string | undefined;
	let location = line;

	const call = line.match(/^(.+) \((.+)\)$/);
	if (call) {
		fn = call[1];
		location = call[2];
	} else {
		const at = line.indexOf("@");
		if (at >= 0) {
			fn = line.slice(0, at) || undefined;
			location = line.slice(at + 1);
		}
	}

	const position = location.match(/^(.+):(\d+):(\d+)$/);
	if (!position) return null;

	const [, filename, lineno, colno] = position;
	return { filename, ...(fn && { function: fn }), lineno: Number(lineno), colno: Number(colno), in_app: filename.startsWith("/") };
}

export function createRemoteLoggingEnvelope(events: readonly object[], dsn: string, sentAt = new Date().toISOString()): string {
	const encoder = new TextEncoder();
	const lines = [JSON.stringify({ sent_at: sentAt, dsn })];

	for (const event of events) {
		const payload = JSON.stringify(event);
		lines.push(JSON.stringify({ type: "event", length: encoder.encode(payload).length }), payload);
	}

	return lines.join("\n");
}

function createEventId(): string {
	return createRemoteLoggingId().replaceAll("-", "");
}

function getUrlPath(url: string): string {
	try {
		return new URL(url, "https://torntools.invalid").pathname;
	} catch {
		return url;
	}
}
