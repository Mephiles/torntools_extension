import { hasAPIData, hasOC1Data } from "@common/utilities/connections/api.ts";
import { addInformationSection, checkDevice, elementBuilder, showInformationSection } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireSidebar } from "@common/utilities/dom/requires.ts";
import { countdownTimers } from "@common/utilities/dom/timers.ts";
import { formatTime } from "@common/utilities/formatting.ts";
import type { FormatTimeOptions } from "@common/utilities/formatting.ts";
import { factiondata, settings } from "@common/utilities/storage/database.ts";
import { isPageWithSidebar, LINKS } from "@common/utilities/torn.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

async function showTimer() {
	await requireSidebar();

	removeTimer();
	await addInformationSection();
	showInformationSection();

	// Next available OC timer
	if (factiondata && "crimes" in factiondata) {
		const factionOCElement = elementBuilder({ type: "span", class: "countdown" });
		const ocArray = Object.values(factiondata.crimes)
			.filter((oc) => !oc.time_completed)
			.sort((a, b) => a.time_left - b.time_left);

		if (ocArray.length) {
			const nextOC = ocArray[0];

			const nextOCTimeLeft = nextOC.time_ready * 1000 - Date.now();

			if (nextOCTimeLeft <= TO_MILLIS.HOURS * 8) factionOCElement.classList.add("short");
			else if (nextOCTimeLeft <= TO_MILLIS.HOURS * 12) factionOCElement.classList.add("medium");

			if (nextOCTimeLeft > 0) {
				const formatOptions: Partial<FormatTimeOptions> = { type: "wordTimer", extraShort: true, showDays: true, truncateSeconds: true };
				factionOCElement.textContent = formatTime({ milliseconds: nextOCTimeLeft }, formatOptions);

				factionOCElement.dataset.end = (nextOC.time_ready * 1000).toString();
				factionOCElement.dataset.timeSettings = JSON.stringify(formatOptions);
				countdownTimers.push(factionOCElement);
			} else {
				factionOCElement.textContent = "OC Ready";
			}
		} else {
			factionOCElement.textContent = "No OCs planned.";
		}

		findElement(".tt-sidebar-information").appendChild(
			elementBuilder({
				type: "section",
				id: "factionOCTimer",
				children: [elementBuilder({ type: "a", class: "title", text: "Faction OC: ", href: LINKS.organizedCrimes }), factionOCElement],
				style: { order: "2" },
			}),
		);
	}
}

function removeTimer() {
	// Timer for the next available *faction* OC
	const secondTimer = findElement("#factionOCTimer", true);
	if (secondTimer) secondTimer.remove();
}

export default class FactionOCTimeFeature extends Feature {
	constructor() {
		super("Faction OC Timer", "sidebar");
	}

	override precondition() {
		return isPageWithSidebar();
	}

	override async requirements() {
		if (!hasAPIData() || !("crimes" in factiondata) || !factiondata.crimes) return "No API access.";
		else if (!hasOC1Data()) return "No OC 1 data.";
		else if (!(await checkDevice()).hasSidebar) return "Not supported on mobiles or tablets!";

		return true;
	}

	override isEnabled() {
		return settings.pages.sidebar.factionOCTimer;
	}

	override async execute() {
		await showTimer();
	}

	override storageKeys() {
		return ["settings.pages.sidebar.factionOCTimer", "factiondata.crimes"];
	}
}
