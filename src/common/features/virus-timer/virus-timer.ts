import { hasAPIData } from "@common/utilities/connections/api.ts";
import { addInformationSection, checkDevice, elementBuilder, showInformationSection } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireSidebar } from "@common/utilities/dom/requires.ts";
import { countdownTimers } from "@common/utilities/dom/timers.ts";
import { formatTime } from "@common/utilities/formatting.ts";
import type { FormatTimeOptions } from "@common/utilities/formatting.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { isPageWithSidebar, LINKS } from "@common/utilities/torn.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

async function showTimer() {
	await requireSidebar();

	removeTimer();
	await addInformationSection();
	showInformationSection();

	findElement(".tt-sidebar-information").appendChild(
		elementBuilder({
			type: "section",
			id: "virusTimer",
			children: [
				elementBuilder({
					type: "a",
					class: "title",
					text: "Virus: ",
					href: LINKS.pc,
				}),
				buildTimeLeftElement(),
			],
			style: { order: "5" },
		}),
	);
}

function buildTimeLeftElement() {
	const timeLeftElement = elementBuilder({ type: "span", class: "countdown" });

	const readyAt: number = (userdata.virus?.until ?? 0) * 1000;
	const timeLeft = readyAt - Date.now();

	if (timeLeft <= TO_MILLIS.HOURS * 8) timeLeftElement.classList.add("short");
	else if (timeLeft <= TO_MILLIS.HOURS * 12) timeLeftElement.classList.add("medium");

	if (timeLeft > 0) {
		const formatOptions: Partial<FormatTimeOptions> = { type: "wordTimer", extraShort: true, showDays: true, truncateSeconds: true };
		timeLeftElement.textContent = formatTime({ milliseconds: timeLeft }, formatOptions);

		timeLeftElement.dataset.end = readyAt.toString();
		timeLeftElement.dataset.timeSettings = JSON.stringify(formatOptions);
		countdownTimers.push(timeLeftElement);
	} else {
		timeLeftElement.textContent = `Ready`;
	}

	return timeLeftElement;
}

function removeTimer() {
	findElement("#virusTimer", true)?.remove();
}

export default class VirusTimerFeature extends Feature {
	constructor() {
		super("Virus Timer", "sidebar");
	}

	override precondition() {
		return isPageWithSidebar();
	}

	override async requirements() {
		if (!hasAPIData() || !settings.apiUsage.user.virus) return "No API access.";
		else if (!(await checkDevice()).hasSidebar) return "Not supported on mobiles or tablets!";

		return true;
	}

	override isEnabled() {
		return settings.pages.sidebar.virusTimer;
	}

	override storageKeys() {
		return ["settings.pages.sidebar.virusTimer"];
	}

	override async execute() {
		await showTimer();
	}
}
