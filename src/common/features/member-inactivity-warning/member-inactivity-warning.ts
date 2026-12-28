import "./member-inactivity-warning.css";
import { isInternalFaction } from "@common/pages/factions-page.ts";
import { isHTMLElement } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { convertToNumber, dropDecimals } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";

let lastActionState: boolean;

function addListener() {
	if (isInternalFaction) {
		addCustomListener(EVENT_CHANNELS.FACTION_INFO, () => addWarning(true));
	}
	addCustomListener(EVENT_CHANNELS.FEATURE_ENABLED, async ({ name }) => {
		if (name !== "Last Action") return;

		lastActionState = true;
		await addWarning(true);
	});
	addCustomListener(EVENT_CHANNELS.FEATURE_RELOADED, async ({ name }) => {
		if (name !== "Last Action") return;

		lastActionState = true;
		await addWarning(true);
	});
	addCustomListener(EVENT_CHANNELS.FACTION_NATIVE_FILTER, () => addWarning(true));
}

async function addWarning(force: boolean) {
	if (!force || !lastActionState) return;

	await requireElement(".tt-last-action");

	for (const row of findAllElements(".members-list .table-body > li")) {
		if (!isHTMLElement(row.nextElementSibling) || !row.nextElementSibling.classList.contains("tt-last-action")) continue;
		// Skip users that are confirmed to be dead IRL.
		if (findElement("[id*='icon77___']", row, true)) continue;

		const days = dropDecimals(convertToNumber(row.nextElementSibling.dataset.hours) / 24);

		for (const warning of settings.factionInactivityWarning) {
			if (warning.days === null || days < warning.days) continue;

			row.style.setProperty("--tt-inactive-background", warning.color);
			row.classList.add("tt-inactive");
		}
	}
}

export default class FactionInactivityWarningFeature extends Feature {
	constructor() {
		super("Member Inactivity Warning", "faction");
	}

	override isEnabled(): boolean {
		return !!settings.factionInactivityWarning.filter((warning) => warning.days !== null).length;
	}

	override initialise() {
		lastActionState = settings.scripts.lastAction.factionMember;
		addListener();
	}

	override async execute() {
		await addWarning(false);
	}

	override async reload() {
		await addWarning(true);
	}

	override storageKeys(): string[] {
		return ["settings.factionInactivityWarning"];
	}
}
