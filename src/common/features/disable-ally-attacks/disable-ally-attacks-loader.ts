import { isAttackData } from "@common/pages/attack-loader-page";
import { hasAPIData } from "@common/utilities/connections/api";
import { elementBuilder, mobile, tablet } from "@common/utilities/dom/dom";
import { findElement } from "@common/utilities/dom/find-elements";
import { addFetchListener } from "@common/utilities/dom/injecting/listeners";
import { requireElement } from "@common/utilities/dom/requires";
import { settings, userdata } from "@common/utilities/storage/database";
import { getPageStatus, isOwnProfile } from "@common/utils/functions/torn";
import { ExecutionTiming, Feature } from "@features/feature";
import styles from "./disable-ally-attacks.module.css";

let closedOption = false;

async function startListener() {
	addFetchListener(({ detail: { page, json, fetch } }) => {
		if (closedOption || page !== "page") return;

		const params = new URL(fetch.url).searchParams;
		const sid = params.get("sid")!;

		if (!isAttackData(sid, json)) return;
		if (!json.DB.defenderUser.factionID || json.viewStyle !== "nonAttack") return;

		disableAttackButton(json.DB.defenderUser.factionID);
	});
}

async function disableAttackButton(factionID: number | null) {
	if (!factionID) return;
	if (findElement(`.${styles.disableAllyAttack}`, true)) return;

	if (!((hasAPIData() && userdata.faction?.id === factionID) || settings.alliedFactions.some((ally) => ally === factionID))) {
		return;
	}

	const selector =
		mobile || tablet
			? "[class*='playerArea__'] [class*='modal__'][class*='defender___']"
			: "[class*='player___']:has([class*='rose___']) [class*='modal__']";
	const node = await requireElement(selector);

	const warning = elementBuilder({
		type: "div",
		class: styles.disableAllyAttack,
		text: "Blocked by TornTools. This player is an ally. Click here if you are sure to attack.",
	});
	warning.addEventListener("click", (event) => {
		if (confirm("Are you sure you want to attack this ally?")) {
			closedOption = true;
			(event.currentTarget as Element).remove();
		}
	});

	node.insertAdjacentElement("afterbegin", warning);
}

export default class DisableAllyAttacksLoaderFeature extends Feature {
	constructor() {
		super("Disable Ally Attacks", "attacks", ExecutionTiming.IMMEDIATELY);
	}

	override precondition() {
		return getPageStatus().access && !isOwnProfile();
	}

	override isEnabled() {
		return settings.pages.profile.disableAllyAttacks;
	}

	override async initialise() {
		await startListener();
	}

	override storageKeys() {
		return ["settings.pages.profile.disableAllyAttacks", "settings.alliedFactions"];
	}
}
