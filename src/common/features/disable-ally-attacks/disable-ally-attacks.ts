import { hasAPIData } from "@common/utilities/connections/api.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { PHX } from "@common/utilities/icons/phosphor-icons.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { getPageStatus, isOwnProfile } from "@common/utilities/torn.ts";
import { isIntNumber } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";
import styles from "./disable-ally-attacks.module.css";

async function startObserver() {
	new MutationObserver(() => disableAttackButton()).observe(await requireElement(".profile-container"), { childList: true });
}

function listenerFunction(event: MouseEvent) {
	event.preventDefault();
	event.stopImmediatePropagation();
	if (confirm("Are you sure you want to attack this ally?")) {
		window.open(findElement<HTMLAnchorElement>(".profile-buttons .profile-button-attack").href, "_self");
	}
}

async function disableAttackButton() {
	await requireElement(".user-info-value [href*='/forums.php']"); // There is always a link to the forums.

	const factionLink = findElement<HTMLAnchorElement>(".user-info-value [href*='/factions.php']", true);
	if (!factionLink) return;

	enableButton();

	const factionID = convertToNumber(new URLSearchParams(factionLink.href).get("ID"));
	const factionName = factionLink.textContent.trim();
	if (
		(hasAPIData() && factionID === userdata.faction?.id) ||
		settings.alliedFactions.some((ally) => {
			if (typeof ally === "number" || isIntNumber(ally)) return ally === factionID || ally.toString() === factionName;
			else return ally.trim() === factionName;
		})
	) {
		const attackButton = findElement(".profile-buttons .profile-button-attack", true);
		if (!attackButton || attackButton.classList.contains("cross")) return;

		const crossSvgNode = PHX();
		crossSvgNode.classList.add(styles.disableAlly);
		attackButton.insertAdjacentElement("beforeend", crossSvgNode);
		crossSvgNode.addEventListener("click", listenerFunction, { capture: true });
	}
}

function enableButton() {
	findAllElements(`.${styles.disableAlly}`).forEach((x) => x.remove());
}

export default class DisableAllyAttacksFeature extends Feature {
	constructor() {
		super("Disable Ally Attacks Profile", "profile");
	}

	override precondition() {
		return getPageStatus().access && !isOwnProfile();
	}

	override isEnabled() {
		return settings.pages.profile.disableAllyAttacks;
	}

	override async initialise() {
		await startObserver();
	}

	override async execute() {
		await disableAttackButton();
	}

	override storageKeys() {
		return ["settings.pages.profile.disableAllyAttacks", "settings.alliedFactions"];
	}
}
