import "./trade-timer.css";
import { ttStorage } from "@common/utilities/context.ts";
import { elementBuilder, isElement } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireChatsLoaded, requireElement } from "@common/utilities/dom/requires.ts";
import { SELECTOR_CHAT_V3__BOX, SELECTOR_CHAT_V3__SEND_BUTTON, SELECTOR_CHAT_V3__TRADE_CHAT } from "@common/utilities/dom/selectors/chat-selectors.ts";
import { countdownTimers, removeCountdownTimer } from "@common/utilities/dom/timers.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { dropDecimals, formatTime } from "@common/utilities/formatting.ts";
import { localdata, settings } from "@common/utilities/storage/database.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

function initialise() {
	addCustomListener(EVENT_CHANNELS.CHAT_OPENED, async ({ chat }) => {
		if (findElement("[class*='chat-box-header__info__'], [class*='title___']", chat).textContent !== "Trade") return;

		await showTimer(chat);
	});
}

let timer: HTMLElement | undefined;

async function showTimer(tradeChat: Element | undefined | null = null) {
	await requireChatsLoaded();

	if (!tradeChat) tradeChat = getTradeChat();

	if (!tradeChat) return;
	await requireElement("[class*='loader___']", { parent: tradeChat, invert: true });

	const sendButton = findElement(`[class*='chat-box-footer__send-icon-wrapper__'], ${SELECTOR_CHAT_V3__SEND_BUTTON}`, tradeChat);
	sendButton.parentElement!.classList.add("tt-modified");

	if (!timer) {
		timer = elementBuilder({
			type: "div",
			id: "tt-trade-timer",
			dataset: {
				doneText: "OK",
				timeSettings: JSON.stringify({ type: "wordTimer", extraShort: true }),
			},
		});
	}
	removeCountdownTimer((x) => x.getAttribute("id") !== "tt-trade-timer");
	countdownTimers.push(timer);

	const now = Date.now();
	if (localdata.tradeMessage > now) {
		timer.textContent = formatTime({ milliseconds: localdata.tradeMessage - now }, { type: "wordTimer", extraShort: true });
		timer.dataset.seconds = dropDecimals((localdata.tradeMessage - now) / TO_MILLIS.SECONDS).toString();
	} else {
		timer.textContent = "OK";
	}

	sendButton.insertAdjacentElement("afterbegin", timer);

	listenTradeChatInput(tradeChat);
}

function getTradeChat() {
	const openChats = findAllElements(SELECTOR_CHAT_V3__TRADE_CHAT);
	if (!openChats.length) return null;

	return openChats.find((chat) => findElement("[class*='title___']", chat).textContent === "Trade") ?? null;
}

function listenTradeChatInput(tradeChat: Element | null) {
	if (!tradeChat) tradeChat = getTradeChat();
	if (!tradeChat) return;

	findElement("textarea", tradeChat).addEventListener("keyup", onKeyUp);
}

async function onKeyUp(event: KeyboardEvent) {
	if (event.key !== "Enter" || !isElement(event.target)) return;

	const tradeChat = event.target.closest(`[class^='chat-box__'], ${SELECTOR_CHAT_V3__BOX}`);
	if (!tradeChat) return;

	if ((event.target as HTMLInputElement).value) return;

	await ttStorage.change({ localdata: { tradeMessage: Date.now() + TO_MILLIS.SECONDS * 61 } });
}

export default class TradeTimerFeature extends Feature {
	constructor() {
		super("Trade Timer", "chat");
	}

	override isEnabled() {
		return settings.pages.chat.tradeTimer;
	}

	override initialise() {
		initialise();
	}

	override async execute() {
		await showTimer();
	}

	override async reload() {
		await showTimer();
	}

	override storageKeys() {
		return ["settings.pages.chat.tradeTimer", "localdata.tradeMessage"];
	}
}
