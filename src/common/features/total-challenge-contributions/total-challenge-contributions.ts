import { isInternalFaction } from "@common/pages/factions-page.ts";
import { createContainer } from "@common/utilities/dom/containers.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import "./total-challenge-contributions.css";

async function addCSVContainer() {
	if (!location.hash.includes("tab=upgrades")) return;

	const descriptionWrap = await requireElement("#factions #faction-upgrades .body #stu-confirmation .description-wrap");
	const contributionsWrap = findElement(".contributions-wrap", descriptionWrap, true);
	if (!contributionsWrap) return;

	const { options } = createContainer("Total Challenge Contributions", {
		nextElement: contributionsWrap,
		onlyHeader: true,
		applyRounding: false,
		collapsible: false,
	});

	const totalContributions = findAllElements(".flexslides li:not(.slide)", contributionsWrap)
		.map((row) => {
			const link = findElement<HTMLAnchorElement>(".player a", row);
			const name = link.getAttribute("aria-label")!;

			return parseInt(name.match(/(?<= \().*(?=\))/)![0].replaceAll(",", ""));
		})
		.reduce((total, value) => total + value, 0);

	options.appendChild(document.createTextNode(formatNumber(totalContributions)));
}

export default class TotalChallengeContributionsFeature extends Feature {
	constructor() {
		super("Total Challenge Contributions", "faction");
	}

	override precondition() {
		return getPageStatus().access && isInternalFaction;
	}

	override isEnabled() {
		return settings.pages.faction.totalChallengeContributions;
	}

	override initialise() {
		addCustomListener(EVENT_CHANNELS.FACTION_UPGRADE_INFO, addCSVContainer);
	}

	override storageKeys() {
		return ["settings.pages.faction.totalChallengeContributions"];
	}
}
