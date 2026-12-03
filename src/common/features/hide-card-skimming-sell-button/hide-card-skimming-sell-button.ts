import { CRIMES2 } from "@common/pages/crimes2-page";
import { settings, storageListeners } from "@common/utils/data/database";
import { addCustomListener, EVENT_CHANNELS } from "@common/utils/functions/events";
import { findAllElements, findElement } from "@common/utils/functions/find-elements";
import { Feature } from "@features/feature";

const ROWS = ".crime-root .virtual-item";
const OPTION_SECTIONS = '[class*="crimeOptionSection"]';
const SELL_BUTTON = "button.commit-button";
const HIDDEN_ATTRIBUTE = "[data-tt-card-skimming-sell-hidden='true']";

let observer: MutationObserver | undefined;
let observedRoot: Element | undefined;

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.CRIMES2_CRIME_LOADED, ({ crime, crimeRoot }) => {
		if (crime !== CRIMES2.CARD_SKIMMING || !crimeRoot) {
			removeSellButton();
			return;
		}

		observeCrimeRoot(crimeRoot);
		hideSellButton();
	});

	addCustomListener(EVENT_CHANNELS.CRIMES2_HOME_LOADED, removeSellButton);

	// The feature manager does not call reload() when a setting is switched off.
	storageListeners.settings.push((_oldSettings, newSettings) => {
		if (!newSettings.pages.crimes2.hideCardSkimmingSellButton) removeSellButton();
	});
}

function observeCrimeRoot(crimeRoot: Element) {
	if (observedRoot === crimeRoot) return;

	observer?.disconnect();
	observedRoot = crimeRoot;

	// Torn replaces virtual rows when the crime list updates, so hide the action again after each render.
	observer = new MutationObserver(hideSellButton);
	observer.observe(crimeRoot, { childList: true, subtree: true });
}

function hideSellButton() {
	if (!observedRoot || !settings.pages.crimes2.hideCardSkimmingSellButton) return;

	for (const row of findAllElements(ROWS, observedRoot)) {
		const isSellCardDetailsRow = findAllElements(OPTION_SECTIONS, row).some(
			(section) => section.textContent?.trim() === "Sell Card Details",
		);
		if (!isSellCardDetailsRow) continue;

		const button = findElement<HTMLButtonElement>(SELL_BUTTON, row, true);
		if (!button) continue;

		const target = button.closest<HTMLElement>('[class*="commitButtonSection"]') ?? button;
		if (target.hasAttribute("data-tt-card-skimming-sell-hidden")) continue;

		target.hidden = true;
		target.setAttribute("data-tt-card-skimming-sell-hidden", "true");
	}
}

function removeSellButton() {
	observer?.disconnect();
	observer = undefined;
	observedRoot = undefined;

	for (const target of findAllElements<HTMLElement>(HIDDEN_ATTRIBUTE)) {
		target.hidden = false;
		target.removeAttribute("data-tt-card-skimming-sell-hidden");
	}
}

function applyToCurrentPage() {
	if (!settings.pages.crimes2.hideCardSkimmingSellButton || !window.location.hash.includes(CRIMES2.CARD_SKIMMING)) return;

	const crimeRoot = findElement(".crime-root", document, true);
	if (!crimeRoot) return;

	observeCrimeRoot(crimeRoot);
	hideSellButton();
}

export default class HideCardSkimmingSellButtonFeature extends Feature {
	constructor() {
		super("Hide Card Skimming Sell Button", "crimes2");
	}

	override isEnabled() {
		return settings.pages.crimes2.hideCardSkimmingSellButton;
	}

	override initialise() {
		initialiseListeners();
	}

	override execute() {
		applyToCurrentPage();
	}

	override reload() {
		if (settings.pages.crimes2.hideCardSkimmingSellButton) applyToCurrentPage();
	}

	override storageKeys() {
		return ["settings.pages.crimes2.hideCardSkimmingSellButton"];
	}
}
