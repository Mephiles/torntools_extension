import { hasAPIData } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { settings, torndata, userdata } from "@common/utilities/storage/database.ts";
import { getPageStatus, getUserBar } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { estimateGymGains, gymPerkMultiplier } from "./gym-gain-calculation.ts";
import styles from "./gym-gain-estimate.module.css";

const STATS = ["strength", "defense", "speed", "dexterity"] as const;
let timer: ReturnType<typeof setTimeout> | undefined;

function scheduleRefresh(delay = 0) {
	clearTimeout(timer);
	timer = setTimeout(refresh, delay);
}

async function refresh() {
	const logo = await requireElement<HTMLImageElement>("#gymroot img[class*='logo_']");
	const gym = torndata.gyms.find((item) => item.name === logo.alt);
	if (!gym) return;

	const [energy] = getUserBar("energy");
	const [happy] = getUserBar("happy");
	const trains = Math.floor(energy / gym.energy_cost);

	for (const stat of STATS) {
		const row = findElement(`#gymroot ul[class*='properties_'] li[class*='${stat}_']`);
		const description = findElement("[class*='description_']", row);
		const value = Number(findElement("[class*='propertyValue_']", row).textContent.replaceAll(",", "").trim());
		const perksAvailable = settings.apiUsage.user.perks && userdata.perks;
		const multiplier = perksAvailable ? gymPerkMultiplier(Object.values(userdata.perks).flat(), stat) : 1;
		const estimate = estimateGymGains(value, happy, gym.modifiers[stat], gym.energy_cost, trains, multiplier, stat);
		let display = findElement(`.${styles.gainEstimate}`, description, true);
		if (!display) {
			display = elementBuilder({ type: "div", class: styles.gainEstimate });
			description.appendChild(display);
		}
		display.textContent = `Est. ${perksAvailable ? "" : "base "}gain: +${formatNumber(estimate.one, { decimals: 2 })} / train\n+${formatNumber(estimate.total, { decimals: 2 })} for ${trains} ${trains === 1 ? "train" : "trains"}`;
		display.title = "Approximate gain. Some bonuses may be missing; happiness loss varies between trains.";
	}
}

export default class GymGainEstimateFeature extends Feature {
	constructor() {
		super("Gym Gain Estimate", "gym");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";
		return true;
	}

	override isEnabled() {
		return settings.pages.gym.gainEstimate;
	}

	override initialise() {
		addCustomListener(EVENT_CHANNELS.GYM_LOAD, () => scheduleRefresh());
		addCustomListener(EVENT_CHANNELS.GYM_TRAIN, () => scheduleRefresh(750));
		addCustomListener(EVENT_CHANNELS.GYM__CHANGE_GYM, () => scheduleRefresh());
	}

	override execute() {
		scheduleRefresh();
	}

	override storageKeys() {
		return ["settings.pages.gym.gainEstimate"];
	}
}
