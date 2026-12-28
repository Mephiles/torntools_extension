import { hasAPIData } from "@common/utilities/connections/api.ts";
import { addInformationSection, checkDevice, elementBuilder, showInformationSection } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireSidebar } from "@common/utilities/dom/requires.ts";
import { countdownTimers } from "@common/utilities/dom/timers.ts";
import { formatDate, formatTime } from "@common/utilities/formatting.ts";
import type { FormatTimeOptions } from "@common/utilities/formatting.ts";
import { factiondata, settings, userdata } from "@common/utilities/storage/database.ts";
import { isPageWithSidebar, LINKS } from "@common/utilities/torn.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";
import type { FetchedFactiondataBasic } from "@/entrypoints/background/updates/factiondata.ts";

async function showTimer() {
	if (factiondata.access === "none") return;

	await requireSidebar();

	removeTimer();
	await addInformationSection();
	showInformationSection();

	const hasRWPlanned = factiondata.rankedwars.some((w) => w.end === 0);
	if (!hasRWPlanned) return;

	findElement(".tt-sidebar-information").appendChild(
		elementBuilder({
			type: "section",
			id: "rwTimer",
			children: [
				elementBuilder({
					type: "a",
					class: "title",
					text: "RW: ",
					href: LINKS.faction__ranked_war,
				}),
				buildTimeLeftElement(factiondata),
			],
			style: { order: "3" },
		}),
	);
}

function buildTimeLeftElement(data: FetchedFactiondataBasic) {
	const timeLeftElement = elementBuilder({ type: "span", class: "countdown" });
	const now = Date.now();

	const war = data.rankedwars[0];

	const startAt = war.start * TO_MILLIS.SECONDS;
	if (war.end !== 0) {
		// Filtered out before we call this function.
		timeLeftElement.textContent = `Unexpected, please report!`;
	} else if (startAt > now) {
		const timeLeft = startAt - now;

		if (timeLeft <= TO_MILLIS.HOURS) timeLeftElement.classList.add("short");
		else if (timeLeft <= TO_MILLIS.HOURS * 6) timeLeftElement.classList.add("medium");

		const formatOptions: Partial<FormatTimeOptions> = { type: "wordTimer", extraShort: true, showDays: true, truncateSeconds: true };
		timeLeftElement.textContent = formatTime({ milliseconds: timeLeft }, formatOptions);
		timeLeftElement.title = `Starts at ${formatDate(startAt, { showYear: true })} at ${formatTime(startAt)}`;

		timeLeftElement.dataset.end = startAt.toString();
		timeLeftElement.dataset.timeSettings = JSON.stringify(formatOptions);
		timeLeftElement.dataset.doneText = "Ongoing";
		countdownTimers.push(timeLeftElement);
	} else {
		timeLeftElement.textContent = `Ongoing`;
		timeLeftElement.title = `Started at ${formatDate(startAt, { showYear: true })} at ${formatTime(startAt)}`;
		timeLeftElement.classList.add("short");
	}

	return timeLeftElement;
}

function removeTimer() {
	findElement("#rwTimer", true)?.remove();
}

export default class RWTimerFeature extends Feature {
	constructor() {
		super("RW Timer", "sidebar");
	}

	override precondition() {
		return isPageWithSidebar();
	}

	override async requirements() {
		if (!hasAPIData()) return "No API access.";
		else if (!(await checkDevice()).hasSidebar) return "Not supported on mobiles or tablets!";

		return true;
	}

	override isEnabled() {
		return settings.pages.sidebar.rwTimer && !!userdata?.faction;
	}

	override async execute() {
		await showTimer();
	}

	override storageKeys() {
		return ["settings.pages.sidebar.rwTimer"];
	}
}
