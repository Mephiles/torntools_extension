import "./war-finish-times.css";
import { isDestroyed, isInternalFaction } from "@common/pages/factions-page.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { formatDate, formatTime, textToTime } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";

function startListeners() {
	if (isInternalFaction) {
		addCustomListener(EVENT_CHANNELS.FACTION_MAIN, addFinishTimes);
	}
}

async function addFinishTimes() {
	if (isInternalFaction && !findElement(".faction-description", true)) return;
	if (!isInternalFaction && (await isDestroyed())) return;

	await requireElement("#react-root .f-war-list");

	for (const timer of findAllElements(".status-wrap .timer:not(.tt-modified)")) {
		const millis = Date.now() + textToTime(timer.textContent);

		timer.insertAdjacentElement("afterend", elementBuilder({ type: "div", class: "tt-timer", text: `${formatTime(millis)} ${formatDate(millis)}` }));
		timer.classList.add("tt-modified");
	}
}

export default class WarFinishTimesFeature extends Feature {
	constructor() {
		super("War Finish Times", "faction");
	}

	override isEnabled() {
		return settings.pages.faction.warFinishTimes;
	}

	override storageKeys(): string[] {
		return ["settings.pages.faction.warFinishTimes"];
	}

	override initialise() {
		startListeners();
	}

	override async execute() {
		await addFinishTimes();
	}
}
