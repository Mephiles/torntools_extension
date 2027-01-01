import { hasAPIData } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { settings, torndata } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { findBetterGym } from "./gym-switch-gym.ts";
import type { AvailableGym, GymStat } from "./gym-switch-gym.ts";
import styles from "./gym-switch.module.css";

const STATS: GymStat[] = ["strength", "speed", "defense", "dexterity"];
const GYM_BUTTONS = "#gymroot button[class*='gymButton_']";
const TRAIN_BUTTON = `button[class*='torn-btn']:not(.${styles.switchButton})`;

let timer: ReturnType<typeof setTimeout> | undefined;

function scheduleRefresh(delay = 0) {
	clearTimeout(timer);
	timer = setTimeout(refresh, delay);
}

function selectGym(event: MouseEvent) {
	event.preventDefault();
	event.stopPropagation();

	const name = (event.currentTarget as HTMLButtonElement).dataset.gymName;
	const gym = name ? findAllElements<HTMLButtonElement>(GYM_BUTTONS).find((button) => button.getAttribute("aria-label")?.startsWith(`${name}.`)) : undefined;

	if (!gym) {
		logger.debug(`Gym Switch: couldn't find ${name ?? "the better gym"} in the gym list.`);
		return;
	}

	event.currentTarget?.dispatchEvent(new Event("mouseout")); // hide the title of our switch button
	gym.click();
}

/** Gyms the player can train at: everything in the gym list that isn't locked, locked-purchased or still being unlocked, matched to the game data by name. */
function getAvailableGyms() {
	const gyms: AvailableGym[] = [];

	for (const button of findAllElements<HTMLButtonElement>(GYM_BUTTONS)) {
		if (!isGymAvailable(button)) continue;

		const label = button.getAttribute("aria-label") ?? "";
		// TODO - Figure out why torndata.gyms can be undefined here. It should always be present.
		const gym = torndata.gyms?.find((item) => label.startsWith(`${item.name}.`));
		if (!gym) continue;

		gyms.push({ id: gym.id, name: gym.name, energyCost: gym.energy_cost, dots: gym.modifiers });
	}

	return gyms;
}

function isGymAvailable(button: HTMLElement) {
	return !button.className.includes("locked___") && !button.className.includes("lockedPurchased___") && !button.className.includes("inProgress___");
}

function applySwitchButton(row: Element, train: HTMLButtonElement, stat: GymStat, better: AvailableGym | null) {
	let button = findElement<HTMLButtonElement>(`.${styles.switchButton}`, row, true);

	if (!better) {
		button?.remove();
		train.classList.remove(styles.hidden);
		return;
	}

	if (!button) {
		button = elementBuilder({
			type: "button",
			class: [styles.switchButton, "torn-btn"],
			text: "SWITCH",
			attributes: { type: "button" },
			events: { click: selectGym },
		});
		train.after(button);
	}

	button.dataset.gymName = better.name;
	button.title = [`Switch to ${better.name} (${better.dots[stat]} dots)`, train.title].filter(Boolean).join("\n");
	train.classList.add(styles.hidden);
}

function refresh() {
	timer = undefined;

	const properties = findElement("#gymroot ul[class*='properties_']", document, true);
	const activeName = findElement<HTMLImageElement>("#gymroot img[class*='logo_']", document, true)?.alt;
	const current = activeName ? torndata.gyms?.find((item) => item.name === activeName) : undefined;
	if (!properties || !current) return;

	const available = getAvailableGyms();
	if (available.length === 0) return;

	for (const stat of STATS) {
		const row = findElement(`li[class*='${stat}_']`, properties, true);
		const train = row ? findElement<HTMLButtonElement>(TRAIN_BUTTON, row, true) : null;

		if (row && train) applySwitchButton(row, train, stat, findBetterGym(stat, available, current.id));
	}
}

export default class GymSwitchFeature extends Feature {
	constructor() {
		super("Gym Switch", "gym");
	}

	override isEnabled() {
		return settings.pages.gym.switchGym;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";
		return true;
	}

	override precondition() {
		return getPageStatus().access;
	}

	override initialise() {
		addCustomListener(EVENT_CHANNELS.GYM_LOAD, () => scheduleRefresh());
		addCustomListener(EVENT_CHANNELS.GYM_TRAIN, () => scheduleRefresh(750));
		addCustomListener(EVENT_CHANNELS.GYM__CHANGE_GYM, () => scheduleRefresh());
	}

	override async execute() {
		scheduleRefresh();
	}

	override storageKeys() {
		return ["settings.pages.gym.switchGym"];
	}
}
