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
