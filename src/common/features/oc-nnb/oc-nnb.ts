import "./oc-nnb.css";
import { isInternalFaction } from "@common/pages/factions-page.ts";
import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { hasAPIData, hasOC1Data } from "@common/utilities/connections/api.ts";
import type { TornstatsFactionCrimes, YATAFactionMembers } from "@common/utilities/connections/api.types.ts";
import { elementBuilder, mobile } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

interface NNBMap {
	[id: string]: NNBInformation;
}

interface NNBInformation {
	verified: boolean;
	nnb: number;
	degree?: boolean;
	federal_judge?: boolean;
	merits?: number;
}

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.FACTION_CRIMES, showNNB);
}

async function startFeature() {
	if (!findElement(".faction-crimes-wrap", true)) return;

	await showNNB();
}

async function showNNB() {
	const data = await loadData().catch((error) => {
		logger.error("Unhandled error. Report this to the TornTools developers!", error);
		return false;
	});
	if (!data) return;

	populateCrimes();
	populateSelection();

	async function loadData() {
		const data: NNBMap = {};

		if (settings.external.tornstats) await loadTornstats();
		if (settings.external.yata) await loadYATA();

		return data;

		async function loadTornstats() {
			let result: TornstatsFactionCrimes;
			if (ttCache.hasValue("crimes", "tornstats")) {
				result = ttCache.get<TornstatsFactionCrimes>("crimes", "tornstats")!;
			} else {
				try {
					result = await fetchData<TornstatsFactionCrimes>("tornstats", { section: "faction/crimes" });

					if (result.status) {
						ttCache.set({ tornstats: result }, TO_MILLIS.HOURS, "crimes");
					}
				} catch (error) {
					logger.info("Failed to load crimes from TornStats.", error);
					return;
				}
			}

			if (result.status) {
				for (const [user, value] of Object.entries(result.members)) {
					if (user in data) {
						data[user].nnb = value.natural_nerve;
						data[user].degree = !!value.psych_degree;
						data[user].federal_judge = !!value.federal_judge;
						data[user].merits = value.crime_success;
						data[user].verified = !!value.verified;
					} else {
						data[user] = {
							nnb: value.natural_nerve,
							degree: !!value.psych_degree,
							federal_judge: !!value.federal_judge,
							merits: value.crime_success,
							verified: !!value.verified,
						};
					}
				}
			}
		}

		async function loadYATA() {
			let result: YATAFactionMembers;
			if (ttCache.hasValue("crimes", "yata")) {
				result = ttCache.get<YATAFactionMembers>("crimes", "yata")!;
			} else {
				try {
					result = await fetchData<YATAFactionMembers>("yata", { section: "faction/crimes/export", includeKey: true });

					ttCache.set({ yata: result }, TO_MILLIS.HOURS, "crimes");
				} catch (error) {
					logger.info("Failed to load crimes from YATA.", error);
					return;
				}
			}

			for (const [user, value] of Object.entries(result.members)) {
				if (!value.nnb) continue;

				if (user in data) {
					const { verified, nnb } = data[user];
					if (!verified && nnb !== value.nnb) data[user].nnb = value.nnb;
				} else {
					data[user] = {
						nnb: value.nnb,
						verified: true,
					};
				}
			}
		}
	}

	function populateCrimes() {
		for (const row of findAllElements(".organize-wrap .crimes-list .details-list > li > ul")) {
			findAllElements(`.level${mobile ? ", .member, .stat" : ""}`, row).forEach((element) => element.classList.add("tt-modified"));

			const stat = findElement(".stat", row);
			if (row.classList.contains("title")) {
				stat.parentElement!.insertBefore(
					elementBuilder({
						type: "li",
						class: "tt-nnb",
						text: "NNB",
						children: [elementBuilder({ type: "div", class: "t-delimiter" })],
					}),
					stat,
				);
				continue;
			}

			const id = findElement(".h", row).getAttribute("href")!.split("XID=")[1];
			if (typeof data === "object" && id in data) {
				const { nnb, verified } = data[id];

				stat.insertAdjacentElement("beforebegin", elementBuilder({ type: "li", class: "tt-nnb", text: `${verified ? "" : "*"}${nnb}` }));
			} else {
				stat.insertAdjacentElement("beforebegin", elementBuilder({ type: "li", class: "tt-nnb", text: "N/A" }));
			}
		}
	}

	function populateSelection() {
		for (const row of findAllElements(".plans-list .item")) {
			findAllElements(`.offences${mobile ? ", .member, .level, .act" : ""}`, row).forEach((element) => element.classList.add("tt-modified"));

			const act = findElement(".act", row);
			if (row.classList.contains("title")) {
				act.parentElement!.insertBefore(
					elementBuilder({
						type: "li",
						class: "tt-nnb short",
						text: "NNB",
						children: [elementBuilder({ type: "div", class: "t-delimiter" })],
					}),
					act,
				);
				continue;
			}

			const id = findElement(".h", row).getAttribute("href")!.split("XID=")[1];
			if (typeof data === "object" && id in data) {
				const { nnb, verified } = data[id];

				act.insertAdjacentElement("beforebegin", elementBuilder({ type: "li", class: "tt-nnb short", text: `${verified ? "" : "*"}${nnb}` }));
			} else {
				act.insertAdjacentElement("beforebegin", elementBuilder({ type: "li", class: "tt-nnb short", text: "N/A" }));
			}
		}
	}
}

export default class OCNNBFeature extends Feature {
	constructor() {
		super("OC NNB", "faction");
	}

	override precondition() {
		return getPageStatus().access && isInternalFaction;
	}

	override isEnabled() {
		return settings.pages.faction.ocNnb;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys() {
		return ["settings.pages.faction.ocNnb", "settings.external.yata"];
	}

	override async requirements() {
		if (!hasAPIData()) return "No API access.";
		else if (!settings.external.yata && !settings.external.tornstats) return "YATA or TornStats not enabled";
		else if (!hasOC1Data()) return "No OC 1 data.";

		return true;
	}
}
