import { formatTime } from "@common/utils/functions/formatting";
import { TO_MILLIS } from "@common/utils/functions/utilities";

export type MuteUnit = "hours" | "minutes";

export const MAX_MUTE_DURATION = TO_MILLIS.DAYS * 30;

function unitToMillis(unit: MuteUnit) {
	return unit === "hours" ? TO_MILLIS.HOURS : TO_MILLIS.MINUTES;
}

export function isMuteActive(mutedUntil: number | null | undefined, now = Date.now()): boolean {
	return !!mutedUntil && mutedUntil > now;
}

export function formatMuteRemaining(remaining: number): string {
	if (remaining < TO_MILLIS.SECONDS) return "";

	return formatTime({ milliseconds: remaining }, { type: "wordTimer", extraShort: true, showDays: true, truncateSeconds: true });
}

export function getMaxMuteAmount(unit: MuteUnit): number {
	return MAX_MUTE_DURATION / unitToMillis(unit);
}

export function parseMuteDuration(value: string, unit: MuteUnit): number | null {
	const amount = Number(value);
	if (!Number.isInteger(amount) || amount < 1 || amount > getMaxMuteAmount(unit)) return null;

	return amount * unitToMillis(unit);
}
