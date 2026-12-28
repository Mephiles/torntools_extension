import "./trade-open-chat.css";
import { elementBuilder, executeScript, getHashParameters } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { browser } from "wxt/browser";

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.TRADE, ({ step }) => addButton(step));
}

function isValidStep(step: string) {
	return ["view", "initiateTrade", "accept"].includes(step);
}

async function addButton(step = getHashParameters().get("step")!) {
	if (!isValidStep(step)) return;

	await requireElement(`#trade-container .log > li .desc a`);

	if (!(await getTraderID())) return;

	const button = elementBuilder({ type: "span", text: "Open Chat", class: "tt-open-chat" });

	button.addEventListener("click", () => executeScript(browser.runtime.getURL("/trade-open-chat--inject.js")));

	findElement("#trade-container > .title-black").appendChild(
		elementBuilder({
			type: "div",
			children: [button],
		}),
	);
}

export async function getTraderID() {
	const cookie = await cookieStore.get("uid");
	if (!cookie) return null;

	const playerID = cookie.value;

	const traderLink = findElement(`#trade-container .log > li .desc a:not([href*="${playerID}"]), .info-msg-cont a:not([href*='${playerID}'])`, true);
	const traderMatch = traderLink?.getAttribute("href")?.match(/XID=(\d*)/i);
	if (!traderMatch) return null;

	return parseInt(traderMatch[1]);
}

export default class TradeOpenChatFeature extends Feature {
	constructor() {
		super("Trade Open Chat", "trade");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.trade.openChat;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await addButton();
	}

	override storageKeys() {
		return ["settings.pages.trade.openChat"];
	}
}
