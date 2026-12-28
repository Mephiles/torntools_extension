import { checkDevice } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireChatsLoaded, requireElement, requireElementOptionally } from "@common/utilities/dom/requires.ts";
import {
	SELECTOR_CHAT_V3__BOX_CONTENT,
	SELECTOR_CHAT_V3__BOX_SCROLLER,
	SELECTOR_CHAT_V3__MESSAGE,
	SELECTOR_CHAT_V3__MESSAGE_SENDER,
} from "@common/utilities/dom/selectors/chat-selectors.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { REACT_UPDATE_VERSIONS, updateReactInput } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function initialiseAutocomplete() {
	addCustomListener(EVENT_CHANNELS.CHAT_OPENED, ({ chat }) => addAutocomplete(chat));
	addCustomListener(EVENT_CHANNELS.CHAT__RECONNECTED_TEXTAREA, ({ chat }) => addAutocomplete(chat));
	addCustomListener(EVENT_CHANNELS.CHAT_RECONNECTED, readSettings);
}

async function readSettings() {
	await requireChatsLoaded();

	await Promise.all(findAllElements("#chatRoot [class*='item___'][style*='z-index']").map((chat) => addAutocomplete(chat)));
}

async function addAutocomplete(chat: HTMLElement) {
	await requireElement("[class*='loader___']", { parent: chat, invert: true });
	await requireElement(SELECTOR_CHAT_V3__BOX_CONTENT, { parent: chat });

	const messages = findAllElements(`${SELECTOR_CHAT_V3__BOX_SCROLLER} ${SELECTOR_CHAT_V3__MESSAGE}`, chat);
	if (!messages.length) return;

	const textarea = await requireElementOptionally("textarea", { parent: chat });
	if (!textarea || textarea?.classList.contains("tt-chat-autocomplete")) return;

	textarea.classList.add("tt-chat-autocomplete");

	let currentUsername: string | null, currentSearchValue: string | null;
	textarea.addEventListener("keydown", (event) => {
		if (event.key !== "Tab") {
			currentUsername = null;
			currentSearchValue = null;
			return;
		}
		event.preventDefault();

		const valueBeforeCursor = textarea.value.slice(0, textarea.selectionStart);
		const searchValueMatch = valueBeforeCursor.match(/([^A-Za-z\d\-_]?)([A-Za-z\d\-_]*)$/)!;
		if (currentSearchValue === null) currentSearchValue = searchValueMatch[2].toLowerCase();

		const matchedUsernames = findAllElements(SELECTOR_CHAT_V3__MESSAGE_SENDER, chat)
			.map((message) => message.textContent.split(":")[0])
			.filter((username, index, array) => array.indexOf(username) === index && username.toLowerCase().startsWith(currentSearchValue!))
			.sort();
		if (!matchedUsernames.length) return;

		let index = currentUsername !== null ? matchedUsernames.indexOf(currentUsername) + 1 : 0;
		if (index > matchedUsernames.length - 1) index = 0;

		currentUsername = matchedUsernames[index];

		const valueStart = (searchValueMatch.index ?? 0) + (searchValueMatch[1].length ?? 0);
		updateReactInput(textarea, textarea.value.slice(0, valueStart) + currentUsername + textarea.value.slice(valueBeforeCursor.length), {
			version: REACT_UPDATE_VERSIONS.DOUBLE_DEFAULT,
		});

		const selectionIndex = valueStart + currentUsername.length;
		textarea.setSelectionRange(selectionIndex, selectionIndex);
	});
	new MutationObserver((_mutations, observer) => {
		observer.disconnect();
		setTimeout(() => addAutocomplete(chat));
	}).observe(findElement(SELECTOR_CHAT_V3__BOX_CONTENT, chat), { childList: true, subtree: true });
}

export default class ChatAutocompleteFeature extends Feature {
	constructor() {
		super("Chat Autocomplete", "chat");
	}

	override async requirements() {
		const devices = await checkDevice();
		if (devices.mobile || devices.tablet) return "Not supported on mobile/tablet!";

		return true;
	}

	override isEnabled() {
		return settings.pages.chat.completeUsernames;
	}

	override initialise() {
		initialiseAutocomplete();
	}

	override async execute() {
		await readSettings();
	}

	override storageKeys() {
		return ["settings.pages.chat.completeUsernames"];
	}
}
