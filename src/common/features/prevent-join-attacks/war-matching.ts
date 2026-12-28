import { TO_MILLIS } from "@common/utilities/utilities.ts";
import type { FactionWars } from "tornapi-typescript";

export interface WarTypesToIgnore {
	ranked: boolean;
	territory: boolean;
	raids: boolean;
}

export function isFightingFaction(wars: FactionWars, factionId: number, ignore: WarTypesToIgnore, now = Date.now()): boolean {
	const isActiveWar = (war: { start: number; end: number | null }) => {
		return war.start * TO_MILLIS.SECONDS <= now && (war.end === null || war.end * TO_MILLIS.SECONDS > now);
	};
	const isParticipant = (war: { factions: { id: number }[] }) => {
		return war.factions.some((faction) => faction.id === factionId);
	};

	return (
		(ignore.ranked && wars.ranked !== null && isActiveWar(wars.ranked) && isParticipant(wars.ranked)) ||
		(ignore.territory && wars.territory.filter(isActiveWar).some(isParticipant)) ||
		(ignore.raids && wars.raids.filter(isActiveWar).some(isParticipant))
	);
}
