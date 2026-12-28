import { isInternalFaction } from "@common/pages/factions-page.ts";
import { CSVExport } from "@common/utilities/csv.ts";
import { createContainer } from "@common/utilities/dom/containers.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { PHFillTable } from "@common/utilities/icons/phosphor-icons.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import styles from "./csv-challenge-contributions.module.css";

async function addCSVContainer() {
	if (!location.hash.includes("tab=upgrades")) return;

	const descriptionWrap = await requireElement("#factions #faction-upgrades .body #stu-confirmation .description-wrap");
	const contributionsWrap = findElement(".contributions-wrap", descriptionWrap, true);
	if (!contributionsWrap) return;

	const { options } = createContainer("Export Challenge Contributions", {
		nextElement: contributionsWrap,
		onlyHeader: true,
		applyRounding: false,
		collapsible: false,
	});

	const exportButton = elementBuilder({
		type: "div",
		class: styles.exportButton,
		children: [PHFillTable(), elementBuilder({ type: "span", text: "CSV" })],
		events: {
			click() {
				const upgradeName = findElement("[role='alert'] .name", descriptionWrap).textContent;

				const csv = new CSVExport(`${upgradeName} Contributors`);
				csv.append(upgradeName);
				csv.append("Number", "Name", "Profile Link", "Ex Member", "Contributions");

				for (const row of findAllElements(".flexslides li:not(.slide)", contributionsWrap)) {
					const link = findElement<HTMLAnchorElement>(".player a", row);
					const name = link.getAttribute("aria-label")!;

					csv.append(
						findElement(".numb", row).textContent,
						name.match(/.*(?= \()/)![0],
						link.href,
						row.classList.contains("ex-member") ? "Yes" : "No",
						name.match(/(?<= \().*(?=\))/)![0],
					);
				}

				csv.download();
			},
		},
	});
	options.appendChild(exportButton);
}

export class CSVChallengeContributionsFeature extends Feature {
	constructor() {
		super("Challenge Contributions to CSV", "faction");
	}

	override precondition() {
		return getPageStatus().access && isInternalFaction;
	}

	override isEnabled() {
		return settings.pages.faction.csvChallengeContributions;
	}

	override initialise() {
		addCustomListener(EVENT_CHANNELS.FACTION_UPGRADE_INFO, addCSVContainer);
	}

	override storageKeys() {
		return ["settings.pages.faction.csvChallengeContributions"];
	}
}
