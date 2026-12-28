import "./user-alias.css";
import { getFactionSubpage, isDestroyed, isInternalFaction } from "@common/pages/factions-page.ts";
import { elementBuilder, isElement } from "@common/utilities/dom/dom.ts";
import { findAllElements } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPage } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { getUserAliasById } from "@features/user-alias/alias.ts";

const SCOPES_LIST = {
	factions: "faction",
	userlist: "userlist",
	hospital: "hospital",
	jail: "jail",
};

const SELECTORS: Record<keyof typeof SCOPES_LIST, { items: string }> = {
	userlist: { items: ".user-info-list-wrap > li[class*='user'] .user.name" },
	factions: { items: ".members-list .table-body > li [class*='linkWrap___'][href*='profiles']" },
	hospital: { items: ".user-info-list-wrap > li .user.name" },
	jail: { items: ".user-info-list-wrap > li .user.name" },
};

function addListeners() {
	document.addEventListener("click", async (event) => {
		if (!isElement(event.target) || !event.target.closest(".pagination-wrap a[href]")) return;

		await addAlias();
	});
	if (isInternalFaction) {
		addCustomListener(EVENT_CHANNELS.FACTION_INFO, addAlias);
	}
}

async function addAlias() {
	removeAlias();

	const currentSelector = SELECTORS[getPage() as keyof typeof SELECTORS];
	await requireElement(currentSelector.items);
	const list = findAllElements<HTMLAnchorElement>(currentSelector.items);
	list.forEach((li) => {
		const liID = convertToNumber(li.href.split("?XID=")[1]);
		const alias = getUserAliasById(liID);
		if (!alias) return;

		const aliasSpan = elementBuilder({ type: "span", class: "tt-user-alias-list", text: alias.alias });
		li.insertAdjacentElement("afterend", aliasSpan);
	});
}

function removeAlias() {
	findAllElements(".tt-user-alias-list").forEach((x) => x.remove());
}

export default class UserAliasUserlistFeature extends Feature {
	constructor() {
		super("User Alias - Userlist", SCOPES_LIST[getPage() as keyof typeof SCOPES_LIST]);
	}

	override isEnabled() {
		return settings.userAlias.length > 0;
	}

	override initialise() {
		addListeners();
	}

	override async execute() {
		if (getPage() === "factions") {
			if (isInternalFaction && getFactionSubpage() !== "info") return;
			if (!isInternalFaction && (await isDestroyed())) return;
		}

		await addAlias();
	}

	override storageKeys() {
		return ["settings.userAlias"];
	}
}
