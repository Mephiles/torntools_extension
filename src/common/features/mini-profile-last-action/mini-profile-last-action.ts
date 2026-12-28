import { findElement } from "@common/utilities/dom/find-elements.ts";
import { addFetchListener } from "@common/utilities/dom/injecting/listeners.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { formatTime } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";

function initialiseMiniProfile() {
	addFetchListener(async (event) => {
		const {
			page,
			json,
			fetch: { url },
		} = event.detail;
		if (page !== "page") return;

		const params = new URL(url).searchParams;
		const sid = params.get("sid");
		if (sid !== "UserMiniProfile") return;

		await showInformation(json);
	});
}

async function showInformation(information: any) {
	if (Number.isNaN(information.user.lastAction.seconds)) return;

	const miniProfile = findElement("#profile-mini-root .mini-profile-wrapper");
	const lastAction = formatTime({ seconds: information.user.lastAction.seconds }, { type: "wordTimer", showDays: true });

	const lastActionDescription = await requireElement(".last-action-desc", { parent: miniProfile });

	lastActionDescription.textContent = `Last Action:\n${lastAction}`;
}

export default class MiniProfileLastActionFeature extends Feature {
	constructor() {
		super("Mini Profile Last Action", "global");
	}

	override isEnabled() {
		return settings.pages.global.miniProfileLastAction;
	}

	override initialise() {
		initialiseMiniProfile();
	}

	override storageKeys() {
		return ["settings.pages.global.miniProfileLastAction"];
	}
}
