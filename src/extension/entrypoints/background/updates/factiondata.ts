import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { FACTION_ACCESS, hasFactionAPIAccess } from "@common/utilities/connections/api.ts";
import type { FactionV1CrimesResponse } from "@common/utilities/connections/torn-api/api-v1.types.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { factiondata, setFactiondata, userdata } from "@common/utilities/storage/database.ts";
import type { StoredFactiondata, StoredFactiondataBasic, StoredFactiondataNoAccess } from "@common/utilities/storage/default-database.ts";
import { hasTimePassed, TO_MILLIS } from "@common/utilities/utilities.ts";
import { calculateOC } from "@extension/entrypoints/background/updates-helper.ts";
import type { FactionBasicResponse, FactionMembersResponse, FactionRankedWarResponse, FactionWarsResponse } from "tornapi-typescript";

export type FetchedFactiondataBasic = FactionBasicResponse & FactionRankedWarResponse & FactionWarsResponse & FactionMembersResponse;
export type FetchedFactiondataWithAccess = FetchedFactiondataBasic & FactionV1CrimesResponse;

const SELECTIONS_BASIC = ["basic", "rankedwars", "members", "wars"];

export async function updateFactiondata() {
	if (!userdata?.faction) {
		setFactiondata({ access: FACTION_ACCESS.none, date: 0 });
	} else {
		const hasFactiondata = !factiondata || typeof factiondata !== "object" || factiondata.access !== FACTION_ACCESS.none;

		if (!hasFactiondata || hasFactionAPIAccess()) {
			setFactiondata(await updateAccess());
		} else {
			const retry = ("retry" in factiondata && !!factiondata.retry) || ("date" in factiondata && hasTimePassed(factiondata.date, TO_MILLIS.HOURS * 6));

			if (retry) setFactiondata(await updateAccess());
			else setFactiondata(await updateBasic());
		}
	}

	await ttStorage.set({ factiondata });

	async function updateAccess(): Promise<StoredFactiondata> {
		try {
			// TODO - Migrate to V2 (faction/crimes).
			const data = await fetchData<FetchedFactiondataWithAccess>("tornv2", {
				section: "faction",
				selections: SELECTIONS_BASIC,
				legacySelections: ["crimes"],
				silent: true,
			});

			return {
				...data,
				access: FACTION_ACCESS.full_access,
				date: Date.now(),
				userCrime: calculateOC(data.crimes, userdata.profile.id),
			};
		} catch (error) {
			if ((error as { code?: number } | null)?.code === 7) {
				const data = await updateBasic();

				return { ...data, retry: Date.now() };
			}

			return { error, access: FACTION_ACCESS.none, date: 0 };
		}
	}

	async function updateBasic(): Promise<(StoredFactiondataBasic | StoredFactiondataNoAccess) & { date: number }> {
		try {
			const data = await fetchData<FetchedFactiondataBasic>("tornv2", {
				section: "faction",
				selections: SELECTIONS_BASIC,
				silent: true,
			});

			return {
				...data,
				access: FACTION_ACCESS.basic,
				date: Date.now(),
			};
		} catch (error) {
			return { error, access: FACTION_ACCESS.none, date: 0 };
		}
	}
}
