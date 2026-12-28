import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { textToTime } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { isTabFocused, TO_MILLIS } from "@common/utilities/utilities.ts";
import { BACKGROUND_SERVICE } from "@extension/services/proxy-services.ts";
import { Feature } from "@features/feature.ts";

let observer: MutationObserver | undefined;
let hasSentNotification = false;

async function addListener() {
	stopListener();

	await requireElement("[class*='playerArea__'] [class*='playerWindow__']");

	const dialogButtons = findElement("[class*='playerArea__'] [class*='playerWindow__'] [class*='dialogButtons__']", true);
	if (dialogButtons) {
		if (dialogButtons.childElementCount === 0) return;

		await new Promise<void>((resolve) => {
			dialogButtons.children[0].addEventListener("click", () => resolve(), { once: true });
		});
	}

	if (findElement("[class*='playerArea__'] [class*='playerWindow__'] [class*='dialog___'][class*='red___']", true)) return;

	const timeoutValue = await requireElement("span[id^='timeout-value'], [class*='labelContainer___']:nth-child(2) [class*='labelTitle___']");

	observer = new MutationObserver((mutations) => {
		if (findElement("div[class^='dialogButtons_']", true)) {
			observer?.disconnect();
			observer = undefined;
			return;
		}

		if (!isTabFocused()) return;

		const seconds = textToTime(mutations[0].target.textContent!, { short: true }) / TO_MILLIS.SECONDS;
		if (seconds <= 0 || seconds >= 30) return;

		if (!hasSentNotification && settings.notifications.types.global) {
			BACKGROUND_SERVICE.notification("Attack Timeout", `Your attack is about to timeout in ${seconds} seconds!`, location.href);
			hasSentNotification = true;
		} else {
			BACKGROUND_SERVICE.playNotificationSound(settings.notifications.sound, settings.notifications.volume);
		}
	});
	observer.observe(timeoutValue.firstChild!, { characterData: true, subtree: true });
}

function stopListener() {
	if (observer) {
		observer.disconnect();
		observer = undefined;
	}
}

export default class AttackTimeoutWarningFeature extends Feature {
	constructor() {
		super("Attack Timeout Warning", "attack");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.attack.timeoutWarning;
	}

	override async execute() {
		await addListener();
	}

	override storageKeys() {
		return ["settings.pages.attack.timeoutWarning"];
	}
}
