import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import type { UserV1DisplayCaseResponse } from "@common/utilities/connections/torn-api/api-v1.types.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { addXHRListener } from "@common/utilities/dom/injecting/listeners.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { createMessageBox, getUserDetails } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import styles from "./display-case-worth.module.css";

function xhrListener() {
	addXHRListener(async ({ detail: { page, xhr } }) => {
		if (page === "displaycase" && (xhr.requestBody === "step=display" || xhr.requestBody.startsWith("userID="))) await addWorth();
	});
}

async function addWorth() {
	const hashId = location.hash.split("/").length > 1 ? location.hash.split("/").at(-1)! : "";

	let userId: number | undefined;
	const details = getUserDetails();
	if (!hashId || (!Number.isNaN(hashId) && ("error" in details || parseInt(hashId) !== details.id))) userId = parseInt(hashId);

	let result: UserV1DisplayCaseResponse | undefined;
	try {
		result = await fetchData<UserV1DisplayCaseResponse>("tornv2", {
			section: "user",
			id: userId,
			legacySelections: ["display"],
		});
	} catch (error) {
		await displayError(!userId, error);
		logger.info("Display Cabinet Worth API Error:", error);
		return;
	}

	const totalValue = result.display.reduce((total, item) => total + item.market_price * item.quantity, 0);

	await displayValue(!userId, totalValue);
}

async function displayValue(isOwn: boolean, value: number) {
	findElement(`.${styles.displayWorth}`, true)?.remove();

	let element: Element;
	if (isOwn) {
		element = createMessageBox(`This display cabinet is worth <span>${formatNumber(value, { currency: true })}</span>.`, {
			class: styles.displayWorth,
			isHTML: true,
		});
	} else {
		element = elementBuilder({
			type: "div",
			class: styles.displayWorth,
			text: "This display cabinet is worth ",
			children: [elementBuilder({ type: "span", text: `${formatNumber(value, { currency: true })}.` })],
		});
	}

	await displayElement(isOwn, element);
}

async function displayError(isOwn: boolean, error: any) {
	let element: Element;
	if (isOwn) {
		element = createMessageBox(`TORN API returned error: ${error.toString()}.`, { class: styles.displayWorth });
	} else {
		element = elementBuilder({ type: "div", class: styles.displayWorth, text: `TORN API returned error: ${error.toString()}` });
	}

	await displayElement(isOwn, element);
}

async function displayElement(isOwn: boolean, element: Element) {
	if (isOwn) {
		(await requireElement(".display-cabinet")).insertAdjacentElement("beforebegin", element);
	} else {
		await requireElement(".info-msg-cont .ajax-preloader", { invert: true });

		findElement(".info-msg-cont .msg").appendChild(element);
	}
}

export default class DisplayCaseWorthFeature extends Feature {
	constructor() {
		super("Display Case Worth", "display case");
	}

	override isEnabled() {
		return settings.pages.displayCase.worth;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";
		return true;
	}

	override initialise() {
		xhrListener();
	}

	override async execute() {
		await addWorth();
	}

	override storageKeys() {
		return ["settings.pages.displayCase.worth"];
	}
}
