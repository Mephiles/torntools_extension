import "./hide-chat.css";
import { ttStorage } from "@common/utilities/context.ts";
import { createCheckbox } from "@common/utilities/dom/elements/checkbox/checkbox.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireChatsLoaded } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { ExecutionTiming, Feature } from "@features/feature.ts";

function initializeListeners() {
	addCustomListener(EVENT_CHANNELS.CHAT_SETTINGS_MENU_OPENED, ({ settingsPanel }) => showButton(settingsPanel));
}

function hideChats() {
	document.documentElement.classList.add("tt-chat-hidden");
}

async function showButton(settingsPanel: HTMLElement | null = null) {
	if (!settingsPanel) {
		await requireChatsLoaded();

		settingsPanel = findElement("#settings_panel", true);
	}

	if (!settingsPanel) return;

	const checkbox = createCheckbox({ description: "Hide chats with TornTools.", class: "tt-hide-chat-option" });
	checkbox.setChecked(settings.pages.chat.hideChat);
	checkbox.onChange(() => {
		const checked = checkbox.isChecked();

		if (checked) hideChats();
		else showChats();

		ttStorage.change({ settings: { pages: { chat: { hideChat: checked } } } });
	});

	if (!settingsPanel.id) {
		settingsPanel.children[1].insertAdjacentElement("afterbegin", checkbox.element);
	} else {
		findElement("[class*='content___']", settingsPanel).insertAdjacentElement("afterbegin", checkbox.element);
	}
}

function showChats() {
	document.documentElement.classList.remove("tt-chat-hidden");
}

export default class HideChatFeature extends Feature {
	constructor() {
		super("Hide Chat", "chat", ExecutionTiming.IMMEDIATELY);
	}

	override isEnabled() {
		return settings.pages.chat.hideChatButton;
	}

	override initialise() {
		initializeListeners();
	}

	override async execute() {
		if (settings.pages.chat.hideChat) hideChats();
		await showButton();
	}

	override storageKeys() {
		return ["settings.pages.chat.hideChatButton"];
	}

	override requiresScreenInformation(): boolean {
		return false;
	}
}
