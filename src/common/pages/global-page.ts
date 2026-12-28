import { FEATURE_MANAGER, SCRIPT_INJECTOR } from "@common/utilities/context.ts";
import { checkDevice, elementBuilder, getSearchParameters, isElement, isHTMLElement } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addFetchListener } from "@common/utilities/dom/injecting/listeners.ts";
import { requireChatsLoaded, requireCondition, requireContent } from "@common/utilities/dom/requires.ts";
import {
	SELECTOR_CHAT_ROOT,
	SELECTOR_CHAT_V3__BOX,
	SELECTOR_CHAT_V3__BOX_CONTENT,
	SELECTOR_CHAT_V3__BOX_SCROLLER,
	SELECTOR_CHAT_V3__MESSAGE,
	SELECTOR_CHAT_V3__MESSAGE_CONTENT,
	SELECTOR_CHAT_V3__VARIOUS_ROOT,
} from "@common/utilities/dom/selectors/chat-selectors.ts";
import { updateTimers } from "@common/utilities/dom/timers.ts";
import { EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";
import { saveFactionMapping } from "@common/utilities/information/faction-mapping-information.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { loadDatabase, settings, storageListeners } from "@common/utilities/storage/database.ts";
import { getPage } from "@common/utilities/torn.ts";
import { noop } from "@common/utilities/utilities.ts";

export function handleDeviceSizeClasses() {
	checkDevice().then(({ mobile, tablet }) => {
		document.body.classList.toggle("tt-mobile", mobile);
		document.body.classList.toggle("tt-tablet", tablet);
		document.body.classList.toggle("tt-desktop", !mobile && !tablet);
	});
}

function handlePopoutClass() {
	if (getSearchParameters().has("popped")) document.documentElement.classList.add("tt-popout");
	else document.documentElement.classList.remove("tt-popout");
}

export async function handleTheme() {
	await loadDatabase();

	document.documentElement.style.setProperty("--tt-theme-color", settings.themes.containers !== "alternative" ? "#fff" : "#acea00");
	document.documentElement.style.setProperty(
		"--tt-theme-background",
		settings.themes.containers !== "alternative" ? "var(--tt-background-green)" : "var(--tt-background-alternative)",
	);
	storageListeners.settings.push((oldSettings) => {
		if (!oldSettings?.themes || !settings?.themes || oldSettings.themes.containers !== settings.themes.containers) {
			document.documentElement.style.setProperty("--tt-theme-color", settings.themes.containers !== "alternative" ? "#fff" : "#acea00");
			document.documentElement.style.setProperty(
				"--tt-theme-background",
				settings.themes.containers !== "alternative" ? "var(--tt-background-green)" : "var(--tt-background-alternative)",
			);
		}
	});
}

export function createOverlay() {
	document.body.appendChild(elementBuilder({ type: "div", class: "tt-overlay tt-hidden" }));
}

export function setupChat() {
	handleFocus();
	observeChat().catch(logger.error);
}

async function observeChat() {
	await requireChatsLoaded();

	const chatRefreshObserver = new MutationObserver((mutations) => {
		triggerCustomListener(EVENT_CHANNELS.CHAT_REFRESHED, { chat: mutations[0].target as Element });
	});
	new MutationObserver((mutations) => {
		if (mutations.every((mutation) => mutation.removedNodes.length === 0)) return;

		triggerCustomListener(EVENT_CHANNELS.CHAT_CLOSED);
	}).observe(findElement("#chatRoot > [class*='root___'] > [class*='root___']:first-child"), { childList: true });
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			Array.from(mutation.addedNodes)
				.filter(isElement)
				.forEach((node) => {
					if (node.tagName === "svg" || !isHTMLElement(node)) return;

					if (node.className?.includes("item___")) {
						if (node.tagName.toLowerCase() !== "button") {
							triggerCustomListener(EVENT_CHANNELS.CHAT_OPENED, { chat: node });
							chatRefreshObserver.observe(findElement(`${SELECTOR_CHAT_V3__BOX_SCROLLER} > div`, node), { childList: true });
						}
					} else if (node.id === "settings_panel") {
						const panel = findElement(":scope > [class*='root___']", mutation.target as Element);

						triggerCustomListener(EVENT_CHANNELS.CHAT_SETTINGS_MENU_OPENED, { settingsPanel: panel });
					} else if (node.id === "people_panel") {
						const panel = findElement(":scope > [class*='root___']", mutation.target as Element);

						triggerCustomListener(EVENT_CHANNELS.CHAT_PEOPLE_MENU_OPENED, { peopleMenu: panel });
					} else if (isElement(mutation.target) && mutation.target.className === "" && findElement(SELECTOR_CHAT_V3__MESSAGE_CONTENT, node, true)) {
						triggerCustomListener(EVENT_CHANNELS.CHAT_MESSAGE, { message: findElement(SELECTOR_CHAT_V3__MESSAGE, node) });
					}
				});
		}
	}).observe(findElement(SELECTOR_CHAT_ROOT), { childList: true, subtree: true });
	new MutationObserver(() => {
		triggerCustomListener(EVENT_CHANNELS.CHAT_RECONNECTED);
	}).observe(findElement(SELECTOR_CHAT_ROOT), { childList: true });

	for (const chat of findAllElements(`${SELECTOR_CHAT_ROOT} ${SELECTOR_CHAT_V3__BOX}`)) {
		const chatPanel = findElement(`:scope > ${SELECTOR_CHAT_V3__VARIOUS_ROOT}`, chat, true);
		if (!chatPanel) continue; // No content in the panel.

		if (chatPanel.id === "people_panel") {
			triggerCustomListener(EVENT_CHANNELS.CHAT_PEOPLE_MENU_OPENED, { peopleMenu: chat });
		} else if (chatPanel.id === "settings_panel") {
			triggerCustomListener(EVENT_CHANNELS.CHAT_SETTINGS_MENU_OPENED, { settingsPanel: chat });
		} else if (!chatPanel.id) {
			// Special panels have an id, normal chats don't.
			triggerCustomListener(EVENT_CHANNELS.CHAT_OPENED, { chat: chat });

			const content = findElement(SELECTOR_CHAT_V3__BOX_CONTENT, chat);
			const initialTextarea = findElement("textarea", content, true);
			new MutationObserver((_mutations, observer) => {
				const textarea = findElement("textarea", content, true);
				if (!textarea) return;

				if (initialTextarea !== textarea) triggerCustomListener(EVENT_CHANNELS.CHAT__RECONNECTED_TEXTAREA, { chat: chat });
				observer.disconnect();
			}).observe(content, { childList: true });
		}
	}
}

async function observeBody() {
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			switch (mutation.attributeName) {
				case "data-layout":
					triggerCustomListener(EVENT_CHANNELS.STATE_CHANGED, { oldState: mutation.oldValue, newState: document.body.dataset.layout });
					break;
			}
		}
	}).observe(document.body, { attributes: true, attributeFilter: ["data-layout"], attributeOldValue: true });
}

function handleFocus() {
	let focusTimeout: number | null = null;

	window.addEventListener("focus", () => {
		if (focusTimeout) return;

		focusTimeout = setTimeout(() => {
			focusTimeout = null;

			triggerCustomListener(EVENT_CHANNELS.WINDOW__FOCUS);
		}, 50);
	});
}

function handlePage() {
	document.body.dataset.page = getPage();
}

export function runGlobalPageScripts() {
	handleDeviceSizeClasses();
	handlePopoutClass();

	SCRIPT_INJECTOR.injectFetch();
	SCRIPT_INJECTOR.injectXHR();
	requireCondition(() => document.body).then(() => {
		handleTheme().catch(noop);
		createOverlay();
		setupChat();
		observeBody().catch(logger.error);
		handlePage();

		setInterval(updateTimers, 1000);
	});
	requireContent().then(() => FEATURE_MANAGER.createPopup());
	addFetchListener(({ detail: { page, json, fetch } }) => {
		if (page !== "page") return;

		const params = new URL(fetch.url).searchParams;
		const sid = params.get("sid");
		if (isUserMiniProfile(sid, json) && json.user.faction !== null) {
			saveFactionMapping(json.user.userID, { id: json.user.faction.id });
		}
	});
}

export interface TornInternalUserMiniProfile {
	currentUser: { playerName: string; userID: number; money: number; canSendAnonymously: true; loggedIn: true };
	user: {
		userID: number;
		faction: { id: number; tag: string; tagImage: string; rank: string } | null;
		playerName: string;
		profileImage: string;
		honorID: number;
		honorStyle: string;
		level: number;
		rank: { userRank: string; userTitle: string };
		age: string;
		role: string;
		isFriend: boolean;
		isEnemy: boolean;
		isTarget: boolean;
		signUp: number;
		lastAction: { seconds: number };
		sendMoneyWarning: unknown;
	};
	icons: { id: number; type: string; title: string; description?: string; url?: string }[];
	profileButtons: {
		buttons: Record<string, { state: string; message: string; link: string; actionDescription: string }>;
	};
	userStatus: { status: { type: string }; trait: { loot: unknown } };
	settings: { showImages: boolean };
}

export function isUserMiniProfile(sid: string | null, _json: any): _json is TornInternalUserMiniProfile {
	return sid === "UserMiniProfile";
}
