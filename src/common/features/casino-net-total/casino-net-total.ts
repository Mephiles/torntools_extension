import "./casino-net-total.css";
import { elementBuilder, isElement } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPage, getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

const page = getPage();

function initialiseListener() {
	if (isBookie()) {
		window.addEventListener("hashchange", async () => {
			if (location.hash.includes("stats/")) {
				await addTotal();
			}
		});
	}
}

async function addTotal() {
	if (isBookie() && !location.hash.includes("stats/")) return;

	for (const statsType of ["overall", "your"]) {
		if (statsType === "overall" && hasOnlyPersonalStats()) continue;

		await requireElement(`#${statsType}-stats .stat-value`);
		const moneyElementsList = document.evaluate(
			`//div[contains(@id,"${statsType}-stats")]
				//li
					[
						(contains(text(), "Total money won") or contains(text(), "Total money gain"))
						or
						(contains(text(), "Total money lost") or contains(text(), "Total money loss"))
					]
						/following-sibling::li[(contains(@class, "stat-value"))]`,
			document,
			null,
			XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
			null,
		);
		if (moneyElementsList.snapshotLength !== 2) continue;
		const totalWon = parseInt(moneyElementsList.snapshotItem(0)!.textContent!.replaceAll(/[$, ]/g, ""));
		const totalLostElement = moneyElementsList.snapshotItem(1);
		if (!isElement(totalLostElement)) return;

		const totalLost = parseInt(totalLostElement.textContent.replaceAll(/[$, ]/g, ""));

		if (findElement(`.${statsType}-stats-wrap .tt-net-total`, true)) return;

		await requireElement(`.stats-wrap .${statsType}-stats-wrap .stat`);
		totalLostElement.closest("li:not(.stat-value)")!.insertAdjacentElement(
			"afterend",
			elementBuilder({
				type: "ul",
				class: ["tt-net-total", isBookie() ? "bookie" : null, isPoker() ? "poker" : null],
				children: [
					elementBuilder({ type: "li", class: "name", text: "Net total" }),
					elementBuilder({ type: "li", class: "value", text: formatNumber(totalWon - totalLost, { currency: true }) }),
				],
			}),
		);
	}

	function hasOnlyPersonalStats() {
		return ["russianroulettestatistics", "holdemstats"].includes(page);
	}

	function isPoker() {
		return page === "holdemstats";
	}
}

function isBookie() {
	return page === "bookie";
}

export default class CasinoNetTotalFeature extends Feature {
	constructor() {
		super("Casino Net Total", "casino");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.casino.netTotal;
	}

	override initialise() {
		initialiseListener();
	}

	override async execute() {
		await addTotal();
	}

	override storageKeys() {
		return ["settings.pages.casino.netTotal"];
	}
}
