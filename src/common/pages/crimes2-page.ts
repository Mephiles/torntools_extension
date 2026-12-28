import { addFetchListener } from "@common/utilities/dom/injecting/listeners.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";
import { logger } from "@common/utilities/logging/logger.ts";

export function setupCrimesV2Page() {
	addFetchListener(
		async ({
			detail: {
				page,
				json,
				fetch: { url },
			},
		}) => {
			try {
				const params = new URL(url).searchParams,
					sid = params.get("sid"),
					step = params.get("step");

				// If Crimes 2 home page is loaded, trigger that.
				if (page === "page" && sid === "crimesData" && step === "hub") {
					triggerCustomListener(EVENT_CHANNELS.CRIMES2_HOME_LOADED);
					return;
				}

				// If not doing a Crimes 2 statuses list or attempt call, return.
				if (!(page === "page" && sid === "crimesData" && ["crimesList", "attempt"].includes(step ?? ""))) return;

				// If any new crime needs a filter, add it here.
				const CRIMES_MAPPING: Record<string, (typeof CRIMES2)[keyof typeof CRIMES2]> = {
					pickpocketing: "pickpocketing",
					// Search for Cash is reached as #/searchforcash, but accept the dashed form too.
					searchforcash: "searchforcash",
					"search-for-cash": "searchforcash",
				};

				const crime =
					Object.entries(CRIMES_MAPPING)
						.filter(([hash]) => window.location.hash.includes(hash))
						.map(([, name]) => name)
						.find(() => true) ?? "__UNKNOWN__";

				triggerCustomListener(EVENT_CHANNELS.CRIMES2_CRIME_LOADED, {
					crime,
					crimeRoot: await requireElement(".crime-root"),
					page,
					url,
					json,
				});
			} catch (err) {
				logger.info("error during Crimes 2.0 listener trigger:", err);
			}
		},
	);
}

export const CRIMES2 = {
	__UNKNOWN__: "__UNKNOWN__",
	BURGLARY: "burglary",
	PICKPOCKETING: "pickpocketing",
	SEARCH_FOR_CASH: "searchforcash",
} as const;

export type TornInternalAttemptCrimeDB = {
	avoidStatsAndNerve: boolean;
	special: 0;
	additionalInfo: unknown;
	ID: number;
	timestamp: number;
	specialRewardToOverride: unknown[];
	demMod: number;
	crimesByType: unknown;
	skillLevelTotal: number;
	currentLevel: number;
	lastSubCrimeID: number;
	lastSubCrimeIDByType: number;
	currentUserStats: unknown;
	currentUserStatistics: {
		label: string;
		value: string;
		available?: boolean;
	}[];
	tutorial: unknown;
	outcome: {
		ID: number;
		result: "success";
		special: boolean;
		story: string[];
		rewards: (
			| {
					type: "items";
					value: {
						id: number;
						name: string;
						amount: number;
					}[];
			  }
			| {
					type: "money";
					value: number;
			  }
			| {
					type: "other";
					textTablet?: string;
					text: string;
			  }
		)[];
	};
	user: {
		playername: string;
		nerve: number;
		money: number;
		isAdmin: boolean;
		isUnderAttack: boolean;
	};
	time: number;
} & (
	| { currentTemplate: string } // Search for Cash
	| { generalInfo: unknown } // Bootlegging
	| { infoByTypeGroup: string; typeGroupSubs: boolean; isInfoByTypeArray: boolean } // Burglary
);

export interface TornInternalAttemptCrime {
	DB: TornInternalAttemptCrimeDB;
}

export function isAttemptCrime(sid: string, step: string, _json: any): _json is TornInternalAttemptCrime {
	return sid === "crimesData" && step === "attempt";
}
