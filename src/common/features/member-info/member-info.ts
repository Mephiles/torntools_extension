import "./member-info.css";
import { isInternalFaction } from "@common/pages/factions-page.ts";
import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { hasFactionAPIAccess } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { getUsername } from "@common/utilities/torn.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";
import type { FactionBalance, FactionBalanceResponse } from "tornapi-typescript";

let lastActionState: boolean;

function addListener() {
	addCustomListener(EVENT_CHANNELS.FACTION_INFO, () => addInfo(true));
	addCustomListener(EVENT_CHANNELS.FEATURE_ENABLED, async ({ name }) => {
		if (name !== "Last Action") return;

		lastActionState = true;
		await addInfo(true);
	});
	addCustomListener(EVENT_CHANNELS.FEATURE_RELOADED, async ({ name }) => {
		if (name !== "Last Action") return;

		lastActionState = true;
		await addInfo(true);
	});
	addCustomListener(EVENT_CHANNELS.FACTION_NATIVE_FILTER, async ({ hasResults }) => {
		removeInfo();
		if (hasResults) await addInfo(true);
	});
	addCustomListener(EVENT_CHANNELS.FACTION_NATIVE_SORT, async () => {
		removeInfo();
		await addInfo(true);
	});
}

async function addInfo(force: boolean) {
	if (!userdata.faction) return;
	if (!force || lastActionState || !userdata.faction) return;

	removeInfo();

	await requireElement(".members-list .table-body > li");
	if (lastActionState) await requireElement(".members-list .table-body.tt-modified > .tt-last-action");

	let balance: FactionBalance;
	if (ttCache.hasValue("faction-members-balance", userdata.faction.id)) {
		balance = ttCache.get<FactionBalance>("faction-members-balance", userdata.faction.id)!;
	} else {
		balance = (await fetchData<FactionBalanceResponse>("tornv2", { section: "faction", selections: ["balance"], silent: true })).balance;

		ttCache.set({ [userdata.faction.id]: balance }, TO_MILLIS.SECONDS * 60, "faction-members-balance");
	}

	if (!balance) {
		logger.info("Failed to load faction balance.");
		return;
	}

	findAllElements(".members-list .table-body > li").forEach((li) => {
		const userID = getUsername(li).id;
		const userBalance = balance.members.find((m) => m.id === userID);
		if (!userBalance || (!userBalance.points && !userBalance.money)) return;

		// Don't show this for fallen players.
		if (findElement(".icons li[id*='icon77___']", li, true)) return;

		const nextSibling = li.nextSibling as HTMLElement | null;

		const memberInfo = elementBuilder({ type: "div", class: "tt-member-info" });
		const parent = lastActionState && nextSibling?.className?.includes("tt-last-action") ? nextSibling : memberInfo;

		if (userBalance.points) {
			parent.appendChild(
				elementBuilder({
					type: "div",
					class: "tt-points-balance",
					text: `Point Balance: ${formatNumber(userBalance.points)}`,
				}),
			);
		}
		if (userBalance.money) {
			parent.appendChild(
				elementBuilder({
					type: "div",
					class: "tt-money-balance",
					text: `Money Balance: ${formatNumber(userBalance.money, { currency: true })}`,
				}),
			);
		}

		if (lastActionState && nextSibling?.className?.includes("tt-last-action")) {
			nextSibling.classList.add("tt-modified");
		} else if (memberInfo.hasChildNodes()) {
			li.insertAdjacentElement("afterend", memberInfo);
		}
	});
}

function removeInfo() {
	findAllElements(".tt-member-info, .tt-points-balance, .tt-money-balance").forEach((x) => x.remove());
	findAllElements(".tt-last-action.tt-modified").forEach((x) => x.classList.remove("modified"));
}

export default class MemberInfoFeature extends Feature {
	constructor() {
		super("Member Info", "faction");
	}

	override precondition() {
		return isInternalFaction;
	}

	override isEnabled() {
		return settings.pages.faction.memberInfo;
	}

	override requirements() {
		if (!hasFactionAPIAccess()) return "No Faction API access!";
		return true;
	}

	override initialise() {
		addListener();
	}

	override async execute() {
		lastActionState = settings.scripts.lastAction.factionMember;
		await addInfo(false);
	}

	override storageKeys() {
		return ["settings.pages.faction.memberInfo"];
	}
}
