import "./user-alias.css";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireChatsLoaded } from "@common/utilities/dom/requires.ts";
import {
	SELECTOR_CHAT_ROOT,
	SELECTOR_CHAT_V3__HEADER_NAME,
	SELECTOR_CHAT_V3__MESSAGE_SENDER,
	SELECTOR_CHAT_V3__MINIMIZED_NAME,
} from "@common/utilities/dom/selectors/chat-selectors.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";
import { getUserAliasById, getUserAliasByName } from "@features/user-alias/alias.ts";

async function addListeners() {
	await requireChatsLoaded();

	addAliasTitle();
	addAliasMessage();

	addCustomListener(EVENT_CHANNELS.CHAT_OPENED, () => {
		addAliasTitle();
		addAliasMessage();
	});
	addCustomListener(EVENT_CHANNELS.CHAT_MESSAGE, ({ message }) => addAliasMessage(message));
	addCustomListener(EVENT_CHANNELS.CHAT_REFRESHED, () => {
		removeAlias();
		addAliasTitle();
		addAliasMessage();
	});
	addCustomListener(EVENT_CHANNELS.CHAT_RECONNECTED, () => {
		removeAlias();
		addAliasTitle();
		addAliasMessage();
	});
	addCustomListener(EVENT_CHANNELS.CHAT_CLOSED, addAliasTitle);
}

function addAliasTitle() {
	findAllElements([SELECTOR_CHAT_V3__MINIMIZED_NAME, SELECTOR_CHAT_V3__HEADER_NAME].join(", ")).forEach((chatHeader) => {
		const chatPlayerTitle = chatHeader.textContent;
		if (!chatPlayerTitle || ["Global", "Faction", "Company", "Trade", "People"].includes(chatPlayerTitle)) return;

		const alias = getUserAliasByName(chatPlayerTitle);
		if (!alias) return;

		originalValue(chatHeader, OriginalSource.SELF);
		chatHeader.textContent = alias.alias;
	});
}

function addAliasMessage(message: Element | null = null) {
	if (!message) {
		settings.userAlias.forEach(({ userId, alias }) => {
			findAllElements(`${SELECTOR_CHAT_ROOT} a${SELECTOR_CHAT_V3__MESSAGE_SENDER}[href*='/profiles.php?XID=${userId}']`).forEach((profileLink) => {
				originalValue(profileLink, OriginalSource.PARENT);
				profileLink.firstChild!.textContent = `${alias}:`;
			});
		});
		return;
	}

	const profileLink = findElement<HTMLAnchorElement>("a[href*='/profiles.php?XID=']", message, true);
	if (!profileLink) return;

	const messageUserID = parseInt(profileLink.href.split("=")[1]);
	const alias = getUserAliasById(messageUserID);
	if (!alias) return;

	originalValue(profileLink, OriginalSource.PARENT);
	profileLink.firstChild!.textContent = `${alias.alias}:`;
}

function originalValue(element: HTMLElement, source: OriginalSource) {
	const hasOriginal = "original" in element.dataset;
	if (hasOriginal) return element.dataset.original!;

	let original = element.textContent;
	if (original.endsWith(":")) original = original.slice(0, original.length - 1);

	element.dataset.original = original;
	element.dataset.originalSource = source;

	return original;
}

enum OriginalSource {
	SELF = "SELF",
	PARENT = "PARENT",
}

function removeAlias() {
	findAllElements(`${SELECTOR_CHAT_ROOT} [data-original][data-original-source]`).forEach((element) => {
		const source = element.dataset.originalSource as OriginalSource;
		const original = element.dataset.original!;

		if (source === OriginalSource.SELF) element.textContent = original;
		else if (source === OriginalSource.PARENT) element.firstChild!.textContent = original;

		delete element.dataset.original;
		delete element.dataset.originalSource;
	});
}

export default class UserAliasChatFeature extends Feature {
	constructor() {
		super("User Alias - Chat", "chat");
	}

	override isEnabled() {
		return settings.userAlias.length > 0;
	}

	override async initialise() {
		await addListeners();
	}

	override reload() {
		removeAlias();
		addAliasTitle();
		addAliasMessage();
	}

	override storageKeys() {
		return ["settings.userAlias"];
	}
}
