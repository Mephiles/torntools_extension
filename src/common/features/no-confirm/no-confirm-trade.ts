import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { DisabledUntilNoticeFeature } from "@features/feature.ts";

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.TRADE, async ({ active }) => {
		if (!active) return;

		await removeConfirmation();
	});
}

async function removeConfirmation() {
	await requireElement("#trade-container .trade-cont");

	const link = findElement(".trade-cancel a.accept", true);
	if (!link) return;

	const url = link.getAttribute("href")!;
	if (!url.includes("accept") || url.includes("accept2")) return;

	link.setAttribute("href", url.replace("accept", "accept2"));
}

export default class NoConfirmTradeFeature extends DisabledUntilNoticeFeature {
	constructor() {
		super("Trade No Confirm", "trade");
	}

	override isEnabled() {
		return settings.scripts.noConfirm.tradeAccept;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await removeConfirmation();
	}

	override storageKeys() {
		return ["settings.scripts.noConfirm.tradeAccept"];
	}
}
