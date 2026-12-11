import { EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";

export type FactionInformation = { factionless: true } | { id: number; name?: string };

export function saveFactionMapping(playerId: number, information: FactionInformation) {
	let actualInformation = { ...information };
	if ("id" in actualInformation && actualInformation.name === undefined) {
		const cached = ttCache.get<FactionInformation>("user-faction", playerId);
		if (cached && "id" in cached && cached.name !== undefined) {
			actualInformation.name = cached.name;
		}
	}

	ttCache.set({ [playerId]: actualInformation }, decideTTLForFactionInformation(information), "user-faction");
	triggerCustomListener(EVENT_CHANNELS.GLOBAL__FACTION_MAPPING, { userId: playerId, information: actualInformation });
}

export function getFactionInformation(playerId: number): FactionInformation | undefined {
	return ttCache.get<FactionInformation>("user-faction", playerId);
}

function decideTTLForFactionInformation(information: FactionInformation): number {
	return "factionless" in information ? TO_MILLIS.HOURS : TO_MILLIS.HOURS * 6;
}
