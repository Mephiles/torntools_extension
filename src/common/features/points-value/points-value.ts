import "./points-value.css";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { checkDevice, executeScript, isElement } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireSidebar } from "@common/utilities/dom/requires.ts";
import { convertToNumber, formatNumber } from "@common/utilities/formatting.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { settings, torndata } from "@common/utilities/storage/database.ts";
import { isPageWithSidebar } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function setTitleAttributes() {
	findAllElements(".tt-points-value > span").forEach((element) => {
		const value = torndata.stats.currency.points_average_cost;
		const points = convertToNumber(findElement("span[class*='value___']", element.parentElement!).textContent);

		element.setAttribute(
			"title",
			`${formatNumber(value, { currency: true })} | ${formatNumber(points)}x = ${formatNumber(value * points, {
				currency: true,
				shorten: 2,
			})}`,
		);
	});
}

async function showValue() {
	await requireSidebar();

	const block = document.evaluate(
		`
			(
				//a[@id='pointsPoints']
				| 
				//div[@id='sidebarroot']
					//span[contains(@class, 'name___')][contains(., 'Points')]
			)
				/parent::p[contains(@class, 'point-block___')]
		`,
		document,
		null,
		XPathResult.FIRST_ORDERED_NODE_TYPE,
		null,
	)?.singleNodeValue;
	if (!block || !isElement(block)) {
		logger.warn("Couldn't find your points block for some odd reason.");
		return;
	}

	block.classList.add("tt-points-value");
	block.addEventListener("mouseover", setTitleAttributes);
	setTitleAttributes();

	executeScript(browser.runtime.getURL("/points-value--inject.js"));
}

export default class PointsValueFeature extends Feature {
	constructor() {
		super("Points Value", "sidebar");
	}

	override precondition() {
		return isPageWithSidebar();
	}

	override async requirements() {
		const { hasSidebar } = await checkDevice();
		if (!hasSidebar) return "Not supported on mobiles or tablets, or page without sidebar!";

		if (!hasAPIData()) return "No API access.";
		return true;
	}

	override isEnabled() {
		return settings.pages.sidebar.pointsValue;
	}

	override async execute() {
		await showValue();
	}

	override storageKeys() {
		return ["settings.pages.sidebar.pointsValue"];
	}
}
