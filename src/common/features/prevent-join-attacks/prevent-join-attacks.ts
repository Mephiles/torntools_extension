import { isAttackData, userId } from "@common/pages/attack-loader-page.ts";
import { elementBuilder, mobile, tablet } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { addFetchListener } from "@common/utilities/dom/injecting/listeners.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { getFactionInformation } from "@common/utilities/information/faction-mapping-information.ts";
import { factiondata, settings } from "@common/utilities/storage/database.ts";
import { ATTACKABLE_NPCS, getPageStatus, isOwnProfile } from "@common/utilities/torn.ts";
import { ExecutionTiming, Feature } from "@features/feature.ts";
import { isFightingFaction } from "./war-matching.ts";
import styles from "./prevent-join-attacks.module.css";

let confirmed = false;
let inProgress = false;

function startListener() {
	addFetchListener(({ detail: { page, json, fetch } }) => {
		if (confirmed || page !== "page") return;

		const params = new URL(fetch.url).searchParams;
		const sid = params.get("sid")!;

		if (!isAttackData(sid, json) || json.viewStyle !== "nonAttack") return;

		void disableAttackButton();
	});
	addCustomListener(EVENT_CHANNELS.GLOBAL__FACTION_MAPPING, async ({ userId: user }) => {
		if (user !== userId) return;

		void disableAttackButton();
	});
}

function isAtWar(userId: number): boolean {
	const wars = "wars" in factiondata ? factiondata.wars : undefined;
	if (!wars) return false;

	let factionInformation = getFactionInformation(userId);
	if (!factionInformation || "factionless" in factionInformation) return false;

	return isFightingFaction(wars, factionInformation.id, {
		ranked: settings.pages.profile.preventJoinAttacksSkipRankedWar,
		territory: settings.pages.profile.preventJoinAttacksSkipTerritoryWars,
		raids: settings.pages.profile.preventJoinAttacksSkipRaids,
	});
}

async function disableAttackButton() {
	if (typeof userId === "undefined") return;

	if (settings.pages.profile.preventJoinAttacksSkipNpcs && ATTACKABLE_NPCS.includes(userId)) return;

	if (isAtWar(userId)) return;
	if (findElement(`.${styles.ttPreventJoinAttack}`, true)) return;

	if (inProgress) return;
	inProgress = true;

	const selector =
		mobile || tablet
			? "[class*='playerArea__'] [class*='modal__'][class*='defender___']"
			: "[class*='player___']:has([class*='rose___']) [class*='modal__']";
	const node = await requireElement(selector);

	const button = findElement(".torn-btn", node, true);
	if (!button) return;

	if (button.textContent.trim() !== "Join fight") return;

	const warning = elementBuilder({
		type: "div",
		class: styles.ttPreventJoinAttack,
		text: "Blocked by TornTools. You are about to join an attack. Click here if you are sure to attack.",
	});
	warning.addEventListener("click", (event) => {
		// if (confirm("Are you sure you want to attack this ally?")) {
		confirmed = true;
		(event.currentTarget as Element).remove();
		// }
	});

	node.insertAdjacentElement("afterbegin", warning);
	inProgress = false;
}

export default class PreventJoinAttacksFeature extends Feature {
	constructor() {
		super("Prevent Join Attacks", "attacks", ExecutionTiming.IMMEDIATELY);
	}

	override precondition() {
		return getPageStatus().access && !isOwnProfile();
	}

	override isEnabled() {
		return settings.pages.profile.preventJoinAttacks;
	}

	override initialise() {
		startListener();
	}

	override async execute() {
		await disableAttackButton();
	}

	override storageKeys() {
		return ["settings.pages.profile.preventJoinAttacks"];
	}

	override requiresScreenInformation(): boolean {
		return false;
	}
}
