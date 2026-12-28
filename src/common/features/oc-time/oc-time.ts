import { hasAPIData, hasOC1Data } from "@common/utilities/connections/api.ts";
import { addInformationSection, checkDevice, elementBuilder, showInformationSection } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireSidebar } from "@common/utilities/dom/requires.ts";
import { countdownTimers } from "@common/utilities/dom/timers.ts";
import { formatTime } from "@common/utilities/formatting.ts";
import type { FormatTimeOptions } from "@common/utilities/formatting.ts";
import { factiondata, settings, userdata } from "@common/utilities/storage/database.ts";
import { isPageWithSidebar, LINKS } from "@common/utilities/torn.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

async function showTimer() {
	await requireSidebar();

	removeTimer();
	await addInformationSection();
	showInformationSection();

	const userCrime = "userCrime" in factiondata ? factiondata.userCrime : userdata.userCrime;
	if (!userCrime) return;

	const timeLeft = userCrime - Date.now();

	const timeLeftElement = elementBuilder({ type: "span", class: "countdown" });
	if (userCrime === -1) {
		timeLeftElement.textContent = "No active OC.";
	} else {
		if (timeLeft <= TO_MILLIS.HOURS * 8) timeLeftElement.classList.add("short");
		else if (timeLeft <= TO_MILLIS.HOURS * 12) timeLeftElement.classList.add("medium");

		if (timeLeft > 0) {
			const formatOptions: Partial<FormatTimeOptions> = { type: "wordTimer", extraShort: true, showDays: true, truncateSeconds: true };
			timeLeftElement.textContent = formatTime({ milliseconds: timeLeft }, formatOptions);

			timeLeftElement.dataset.end = userCrime.toString();
			timeLeftElement.dataset.timeSettings = JSON.stringify(formatOptions);
			countdownTimers.push(timeLeftElement);
		} else {
			timeLeftElement.textContent = "Ready";
		}
	}

	findElement(".tt-sidebar-information").appendChild(
		elementBuilder({
			type: "section",
			id: "ocTimer",
			children: [elementBuilder({ type: "a", class: "title", text: "OC: ", href: LINKS.organizedCrimes }), timeLeftElement],
			style: { order: "1" },
		}),
	);
}

function removeTimer() {
	const timer = findElement("#ocTimer", true);
	if (timer) timer.remove();
}

export default class OCTimeFeature extends Feature {
	constructor() {
		super("OC Time", "sidebar");
	}

	override precondition() {
		return isPageWithSidebar();
	}

	override async requirements() {
		if (!hasAPIData() || !((settings.apiUsage.user.icons && userdata.userCrime) || "userCrime" in factiondata)) return "No API access.";
		else if (!hasOC1Data()) return "No OC 1 data.";
		else if (!(await checkDevice()).hasSidebar) return "Not supported on mobiles or tablets!";

		return true;
	}

	override isEnabled() {
		return settings.pages.sidebar.ocTimer && !!userdata?.faction;
	}

	override async execute() {
		await showTimer();
	}

	override storageKeys() {
		return ["settings.pages.sidebar.ocTimer", "factiondata.userCrime", "userdata.userCrime"];
	}
}
