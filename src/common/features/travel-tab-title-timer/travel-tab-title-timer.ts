import { requireElement } from "@common/utilities/dom/requires.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { isFlying } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

async function showTabTimer() {
	const timerElement = await requireElement("[class*='progressTextLineBreaker__'] time");

	setInterval(() => updateTabTimer(timerElement), 1000);
	updateTabTimer(timerElement);
}

function updateTabTimer(timerElement: HTMLElement) {
	document.title = `${timerElement.innerText} | TORN`;
}

export default class TravelTabTitleTimerFeature extends Feature {
	constructor() {
		super("Travel Tab Title Timer", "travel");
	}

	override precondition() {
		return isFlying();
	}

	override isEnabled(): boolean {
		return settings.pages.travel.tabTitleTimer;
	}

	override storageKeys(): string[] {
		return ["settings.pages.travel.tabTitleTimer"];
	}

	override async execute() {
		await showTabTimer();
	}
}
