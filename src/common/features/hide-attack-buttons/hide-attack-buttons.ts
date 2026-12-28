import { isElement } from "@common/utilities/dom/dom.ts";
import { findAllElements } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { ExecutionTiming, Feature } from "@features/feature.ts";

let observer: MutationObserver | undefined;

async function addObserver() {
	const defenderDiv = await requireElement("#defender");
	await removeObserver();

	if (!observer)
		observer = new MutationObserver((mutations) => {
			mutations.forEach((mutation) => {
				if (mutation.addedNodes?.length && Array.from(mutation.addedNodes)?.some((node) => isElement(node) && node.matches("[class*='defender__']"))) {
					removeObserver().catch(logger.error);

					findAllElements("button", defenderDiv).forEach((button) => {
						if (settings.pages.attack.hideAttackButtons.includes(button.textContent.trim())) button.classList.add("tt-hidden");
					});
				}
			});
		});
	observer.observe(defenderDiv, { childList: true, subtree: true });
}

async function removeObserver() {
	if (observer) {
		observer.disconnect();
		observer = undefined;
	}
	findAllElements("#defender [class*='defender__'] button.tt-hidden").forEach((x) => x.classList.remove("tt-hidden"));
}

export default class HideAttackButtonsFeature extends Feature {
	constructor() {
		super("Hide Attack Buttons", "attack", ExecutionTiming.IMMEDIATELY);
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.attack.hideAttackButtons.length > 0;
	}

	override async execute() {
		await addObserver();
	}

	override storageKeys() {
		return ["settings.pages.attack.hideAttackButtons"];
	}
}
