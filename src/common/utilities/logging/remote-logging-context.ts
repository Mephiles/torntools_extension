import { SOURCE_SERVICE } from "@/services/proxy-services.ts";

export async function getErrorEventContext(event: ErrorEvent) {
	const location = await SOURCE_SERVICE.fromSource(event.lineno, event.colno).catch(() => null);

	return {
		message: event.message,
		filename: event.filename,
		lineno: event.lineno,
		colno: event.colno,
		...(location && { mappedSource: `${location.path}:${location.line}:${location.column}` }),
	};
}

export function getRejectionEventContext(event: PromiseRejectionEvent) {
	const reason = event.reason;

	if (reason instanceof Error) return { reason: { name: reason.name, message: reason.message } };

	return { reason: typeof reason === "string" ? reason.slice(0, 1_000) : String(reason), reasonType: typeof reason };
}
