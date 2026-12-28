import { isLotteryData } from "@common/pages/lottery-page.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { addXHRListener } from "@common/utilities/dom/injecting/listeners.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";
import { lotteryTickets } from "./lottery-chance-calculation.ts";
import styles from "./lottery-chance.module.css";

const LOTTERIES = ["daily-dime", "lucky-shot", "holy-grail"];

function initialize() {
	addXHRListener(({ detail: { page, xhr, json } }) => {
		if (page !== "page") return;

		const sid = new URL(xhr.responseURL).searchParams.get("sid");
		if (!isLotteryData(sid, json)) return;

		updateChances(lotteryTickets(json));
	});
}

function updateChances(data: { id: string; owned: number; total: number }[]) {
	for (const id of LOTTERIES) {
		const description = findElement(`#${id} .desc`);

		const ticketData = data.find((item) => item.id === id);
		if (!ticketData) continue;

		const { owned, total } = ticketData;
		const chance = (owned / total) * 100;

		const text = `Current Chance: ${chance.toFixed(6)}%`;

		const display = findElement(`.${styles.lotteryChance}`, description, true);
		if (display) {
			if (display.textContent !== text) display.textContent = text;
		} else {
			description.appendChild(
				elementBuilder({
					type: "div",
					class: styles.lotteryChance,
					text,
				}),
			);
		}
	}
}

export default class LotteryChanceFeature extends Feature {
	constructor() {
		super("Lottery Chance", "lottery");
	}

	override isEnabled() {
		return settings.pages.lottery.chance;
	}

	override storageKeys() {
		return ["settings.pages.lottery.chance"];
	}

	override initialise() {
		initialize();
	}
}
