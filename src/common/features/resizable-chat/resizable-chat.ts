import { ttStorage } from "@common/utilities/context.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireChatsLoaded, requireElement } from "@common/utilities/dom/requires.ts";
import { SELECTOR_CHAT_ROOT, SELECTOR_CHAT_V3__BOX, SELECTOR_CHAT_V3__VARIOUS_ROOT } from "@common/utilities/dom/selectors/chat-selectors.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { localdata, settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";
import styles from "./resizable-chat.module.css";

const MIN_HEIGHT = 26;
const MAX_HEIGHT = 64;

export interface StoredResizableChats {
	[key: string]: string;
}

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.CHAT_OPENED, ({ chat }) => resizeInput(chat));
	addCustomListener(EVENT_CHANNELS.CHAT__RECONNECTED_TEXTAREA, ({ chat }) => resizeInput(chat));
	addCustomListener(EVENT_CHANNELS.CHAT_RECONNECTED, startFeature);
}

let resizeObserver: ResizeObserver | undefined;

async function startFeature() {
	await requireChatsLoaded();

	await Promise.all(findAllElements(`${SELECTOR_CHAT_ROOT} ${SELECTOR_CHAT_V3__BOX}`).map((textarea) => resizeInput(textarea)));
}

async function resizeInput(chat: HTMLElement) {
	const firstRoot = findElement(SELECTOR_CHAT_V3__VARIOUS_ROOT, chat, true);
	if (!firstRoot || firstRoot.id) return;

	const loader = await requireElement("[class*='loader___']", { parent: chat, invert: true }).catch(() => false);
	if (!loader) return;

	const textarea = await requireElement<HTMLTextAreaElement>("textarea", { parent: chat });

	const id = findElement(`${SELECTOR_CHAT_V3__VARIOUS_ROOT}[id]`, chat).id;

	if (id in localdata.chatResize) {
		textarea.style.height = localdata.chatResize[id];
	}

	textarea.classList.add(styles.resizableChat);

	resizeObserver = new ResizeObserver(async () => {
		const setHeight = parseInt(textarea.style.height);
		const newHeight = Math.max(Math.min(setHeight, MAX_HEIGHT), MIN_HEIGHT);

		await ttStorage.change({ localdata: { chatResize: { [id]: !Number.isNaN(newHeight) ? `${newHeight}px` : undefined } } });
	});
	resizeObserver.observe(textarea);
}

export default class ResizableChatFeature extends Feature {
	constructor() {
		super("Resizable Chat", "chat");
	}

	override isEnabled() {
		return settings.pages.chat.resizable;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys() {
		return ["settings.pages.chat.resizable"];
	}
}
