import { usingFirefox } from "@common/utilities/compatibility/browser.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;

export const SCRIPT_TYPE = (() => {
	if (typeof window === "undefined" || window.location.href.endsWith("/_generated_background_page.html")) {
		return "BACKGROUND";
	} else if (typeof browser === "object" && browser.action) {
		return "POPUP";
		// } else if (!chrome?.runtime?.onMessage) {
		// return "WEB";
	} else if (typeof location !== "undefined" && location.protocol?.includes("extension")) {
		return "INTERNAL_CONTENT";
	} else {
		return "CONTENT";
	}
})();

export function arraysEquals(a1: unknown[], a2: unknown[]) {
	if (a1.length !== a2.length) return false;

	for (let i = 0; i < a1.length; i++) {
		if (!valueEquals(a1[i], a2[i])) {
			return false;
		}
	}
	return true;
}

export function objectsEquals(o1: object, o2: object) {
	if (Object.is(o1, o2)) return true;

	const entries1 = new Map(Object.entries(o1));
	const entries2 = new Map(Object.entries(o2));
	if (entries1.size !== entries2.size) return false;

	for (const [property, x1] of entries1) {
		const x2 = entries2.get(property);
		if (x2 === undefined && !entries2.has(property)) return false;

		if (!valueEquals(x1, x2)) {
			return false;
		}
	}

	return true;
}

export function valueEquals(x1: unknown, x2: unknown) {
	if (typeof x1 !== typeof x2) return false;

	if (Array.isArray(x1) && Array.isArray(x2)) {
		return arraysEquals(x1, x2);
	} else if (typeof x1 === "object" && typeof x2 === "object" && x1 !== null && x2 !== null) {
		return objectsEquals(x1, x2);
	} else {
		return x1 === x2;
	}
}

export function sleep(millis: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, millis));
}

export const TO_MILLIS = {
	SECONDS: 1000,
	MINUTES: 1000 * 60,
	HOURS: 1000 * 60 * 60,
	DAYS: 1000 * 60 * 60 * 24,
} as const;

export function isIntNumber(number: string | null): boolean {
	if (number === null) return false;
	if (number.match(/[a-zA-Z]/)) return false;

	const _number = parseFloat(number);
	return !Number.isNaN(_number) && Number.isFinite(_number) && _number % 1 === 0;
}

export function isSameUTCDay(date1: number | string | Date, date2: number | string | Date) {
	const _date1 = new Date(date1);
	const _date2 = new Date(date2);

	return _date1.setUTCHours(24, 0, 0, 0) === _date2.setUTCHours(24, 0, 0, 0);
}

export function getUTCTodayAtTime(hours: number, minutes: number) {
	const date = new Date();
	date.setUTCHours(hours, minutes);

	return date;
}

export function isToday(timestamp: number) {
	return new Date().getDate() === new Date(timestamp).getDate();
}

export function hasTimePassed(timestamp: number, time: number) {
	const difference = Date.now() - timestamp;

	return Math.abs(difference) >= time;
}

export function getUUID() {
	return `_${Math.random().toString(36).slice(2, 11)}`;
}

export function getCookie(cname: string) {
	const name = `${cname}=`;

	for (let cookie of decodeURIComponent(document.cookie).split(";")) {
		cookie = cookie.trimStart();

		if (cookie.includes(name)) {
			return cookie.slice(name.length);
		}
	}
	return "";
}

export function toCorrectType(object: { [key: string]: any }) {
	object = { ...object };

	for (const key in object) {
		const value = object[key];
		if (value === "true") object[key] = true;
		else if (value === "false") object[key] = false;
		else if (!Number.isNaN(parseFloat(value))) object[key] = parseFloat(value);
	}

	return object;
}

export function toClipboard(text: string) {
	if (navigator?.clipboard?.writeText) {
		navigator.clipboard.writeText(text).then(noop);
		return true;
	} else {
		const textarea = elementBuilder({ type: "textarea", value: text, style: { position: "absolute", left: "-9999px" }, attributes: { readonly: "" } });
		document.body.appendChild(textarea);

		textarea.select();
		// oxlint-disable-next-line typescript/no-deprecated -- legacy fallback for browsers without navigator.clipboard; no modern replacement exists for this path
		const copied = document.execCommand("copy");

		textarea.remove();
		return copied;
	}
}

export function getTimeUntilNextJobUpdate() {
	const now = Date.now();

	const nextJobUpdate = new Date();
	nextJobUpdate.setUTCHours(18);
	nextJobUpdate.setUTCMinutes(30);
	nextJobUpdate.setUTCSeconds(0);
	nextJobUpdate.setUTCMilliseconds(0);

	// If the current time is after 6:30 PM, add 1 day to the target time
	if (nextJobUpdate.getTime() <= now) {
		nextJobUpdate.setDate(nextJobUpdate.getDate() + 1);
	}

	return nextJobUpdate.getTime() - now;
}

export function toNumericVersion(version: string) {
	return parseInt(
		version
			.split(".")
			.map((part) => part.padStart(3, "0"))
			.join("")
			.padEnd(9, "9"),
	);
}

export function calculateDatePeriod(startDate: Date, endDate: Date) {
	// Ensure endDate is not before startDate
	if (startDate > endDate) {
		[startDate, endDate] = [endDate, startDate]; // Swap if dates are in wrong order
	}

	// Create mutable copies of the dates to avoid modifying the originals
	const currentStartDate = new Date(startDate.getTime());
	const currentEndDate = new Date(endDate.getTime());

	// Increment years until adding another year would exceed the end date
	let years = 0;
	while (
		currentStartDate.getFullYear() + 1 <= currentEndDate.getFullYear() ||
		(currentStartDate.getFullYear() + 1 === currentEndDate.getFullYear() &&
			(currentStartDate.getMonth() < currentEndDate.getMonth() ||
				(currentStartDate.getMonth() === currentEndDate.getMonth() && currentStartDate.getDate() <= currentEndDate.getDate())))
	) {
		currentStartDate.setFullYear(currentStartDate.getFullYear() + 1);
		years++;
	}

	// Adjust currentStartDate back by one year if it overshot
	if (currentStartDate > currentEndDate && years > 0) {
		currentStartDate.setFullYear(currentStartDate.getFullYear() - 1);
		years--;
	}

	// Increment months until adding another month would exceed the end date
	let months = 0;
	while (currentStartDate.getMonth() < 11 || currentStartDate.getFullYear() < currentEndDate.getFullYear()) {
		const testDate = new Date(currentStartDate.getTime());
		testDate.setMonth(testDate.getMonth() + 1);

		if (testDate > currentEndDate) {
			break;
		}
		currentStartDate.setMonth(currentStartDate.getMonth() + 1);
		months++;
	}

	// Calculate days
	// The difference in milliseconds between the remaining dates
	const diffTime = Math.abs(currentEndDate.getTime() - currentStartDate.getTime());
	// Convert milliseconds to days
	const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));

	return { years, months, days };
}

export function toRecord<TItem, TValue, TKey extends string = string>(
	array: TItem[],
	fn: (item: TItem, index: number) => [TKey, TValue],
): Record<TKey, TValue> {
	return array.reduce<Record<TKey, TValue>>(
		(record, item, index) => {
			const [key, value] = fn(item, index);
			record[key] = value;

			return record;
		},
		{} as Record<TKey, TValue>,
	);
}

export function groupBy<TItem, TValue>(array: TItem[], fn: (item: TItem, index: number) => [string, TValue]): Record<string, TValue[]> {
	return array.reduce<Record<string, TValue[]>>((record, item, index) => {
		const [key, value] = fn(item, index);
		record[key] = record[key] ?? [];
		record[key].push(value);

		return record;
	}, {});
}

/** Adds the entry unless that id is already in the list, so a second add can never create a duplicate row. */
export function pushUniqueById<T extends { id: number }>(list: T[], entry: T) {
	if (list.some((existing) => existing.id === entry.id)) return;

	list.push(entry);
}

/** Keeps the first entry per id, for lists that already ended up with duplicates. */
export function dedupeById<T extends { id: number }>(list: T[]): T[] {
	const ids = new Set<number>();

	return list.filter((entry) => {
		if (ids.has(entry.id)) return false;

		ids.add(entry.id);
		return true;
	});
}

/**
 * Like keyof but for keys with specific value.
 *
 * For example: `TypedKeyOf<{a: number; b: string}, string>` will yield `'b'`
 */
export type TypedKeyOf<T, K> = { [P in keyof T]: T[P] extends K ? P : never }[keyof T];

export function getTypedKeyOf<T, K>(item: T, typedKeyOf: TypedKeyOf<T, K>): K {
	return item[typedKeyOf] as K;
}

export function isTabFocused() {
	return document.hasFocus();
}

export function isNumber(x: any): x is number {
	return typeof x === "number";
}

export function isSpeechSynthesisAvailable() {
	return typeof SpeechSynthesisUtterance !== "undefined";
}

export async function speakText(text: string, { volume, voice, rate }: { volume: number; voice: string; rate: number }) {
	if (!isSpeechSynthesisAvailable()) return;

	const utterance = new SpeechSynthesisUtterance(text);
	utterance.volume = volume;
	utterance.rate = rate;
	if (voice !== "default") utterance.voice = await getSpeechVoice(voice);

	window.speechSynthesis.speak(utterance);
}

async function getSpeechVoice(name: string): Promise<SpeechSynthesisVoice | null> {
	const matchVoice = () => window.speechSynthesis.getVoices().find((voice) => `${voice.name} (${voice.lang})` === name) ?? null;

	const loaded = matchVoice();
	if (loaded) return loaded;

	return new Promise((resolve) => {
		const resolveVoice = () => {
			clearTimeout(timer);
			window.speechSynthesis.removeEventListener("voiceschanged", resolveVoice);
			resolve(matchVoice());
		};
		const timer = setTimeout(resolveVoice, 1000);

		window.speechSynthesis.addEventListener("voiceschanged", resolveVoice);
	});
}

export function contextSafeCustomEvent<T = never>(event: string, detail: T): CustomEvent<T> {
	const safeDetail: T = usingFirefox() ? document.defaultView!.structuredClone(detail) : detail;

	return new CustomEvent(event, { detail: safeDetail });
}

export function readableErrorMessage(error: unknown): string {
	if (!error) {
		return `Unknown error, this should be reported: ${error}`;
	} else if (error instanceof Error) {
		return `${error.name}: ${error.message}`;
	} else if (typeof error === "string") {
		return error;
	} else if (typeof error === "object" && !Array.isArray(error)) {
		if ("message" in error) {
			return String(error.message);
		} else if ("error" in error) {
			return String(error.error);
		}
	}

	return `Unknown error, this should be reported: ${JSON.stringify(error)}`;
}

export function noop() {}

/**
 * Wraps a promise-returning function so that concurrent calls share the first run. Once that run settles, the next call runs the function again.
 */
export function singleFlight<T>(fn: () => Promise<T>): () => Promise<T> {
	let inFlight: Promise<T> | null = null;

	return () => {
		if (inFlight) return inFlight;

		inFlight = fn().finally(() => (inFlight = null));

		return inFlight;
	};
}
