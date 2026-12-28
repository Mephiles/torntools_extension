import "./last-action.css";
import { isDestroyed, isInternalFaction, readFactionDetails } from "@common/pages/factions-page.ts";
import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { dropDecimals } from "@common/utilities/formatting.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getUsername } from "@common/utilities/torn.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";
import type { FactionMember, FactionMembersResponse } from "tornapi-typescript";

let _members: FactionMember[] | undefined;

function addListener() {
	if (isInternalFaction) {
		addCustomListener(EVENT_CHANNELS.FACTION_INFO, () => addLastAction(true));
	}
	addCustomListener(EVENT_CHANNELS.FACTION_NATIVE_FILTER, async ({ hasResults }) => {
		removeLastAction();
		if (hasResults) await addLastAction(true);
	});
	addCustomListener(EVENT_CHANNELS.FACTION_NATIVE_SORT, async () => {
		removeLastAction();
		await addLastAction(true);
	});
	addCustomListener(EVENT_CHANNELS.FACTION_NATIVE_ICON_UPDATE, async () => {
		removeLastAction();
		await addLastAction(true);
	});
}

async function addLastAction(force: boolean) {
	if (isInternalFaction && !force) return;
	if (!isInternalFaction && (await isDestroyed())) return;
	if (findElement(".tt-last-action", true)) return;

	await requireElement(".members-list .table-body > li");

	const id = isInternalFaction ? "own" : (await readFactionDetails())?.id;
	if (!id) return;

	const members = await loadMembers(id);
	if (!members) return;

	const list = findElement(".members-list .table-body", true);
	if (!list) return;

	list.classList.add("tt-modified");
	const nowDate = Date.now();
	let maxHours = 0;
	findAllElements(":scope > li.table-row", list).forEach((row) => {
		// Don't show this for fallen players.
		if (findElement(".icons li[id*='icon77___']", row, true)) return;

		const userID = getUsername(row).id;
		const member = members.find((m) => m.id === userID);
		if (!member) return;
		const hours = dropDecimals((nowDate - member.last_action.timestamp * 1000) / TO_MILLIS.HOURS);

		const element = elementBuilder({
			type: "div",
			class: "tt-last-action",
			text: `Last action: ${member.last_action.relative}`,
			dataset: {
				hours: hours,
			},
		});
		if (row.classList.contains("tt-hidden")) element.classList.add("tt-hidden");

		row.insertAdjacentElement("afterend", element);
		if (hours > maxHours) maxHours = hours;
	});
	list.dataset.maxHours = maxHours.toString();

	async function loadMembers(id: number | "own") {
		if (!_members) {
			if (ttCache.hasValue("faction-members", id)) {
				_members = ttCache.get<FactionMember[]>("faction-members", id);
			} else {
				_members = (
					await fetchData<FactionMembersResponse>("tornv2", {
						section: "faction",
						...(Number.isNaN(parseInt(id.toString())) ? {} : { id }),
						selections: ["members"],
						silent: true,
					})
				).members;

				ttCache.set({ [id]: _members }, TO_MILLIS.SECONDS * 30, "faction-members");
			}
		}

		return _members;
	}
}

function removeLastAction() {
	const list = findElement(".members-list .table-body.tt-modified", true);
	if (list) {
		findAllElements(":scope > div.tt-last-action", list).forEach((x) => x.remove());
		list.classList.remove("tt-modified");
	}
}

export default class LastActionFactionFeature extends Feature {
	constructor() {
		super("Last Action Faction", "last action");
	}

	override isEnabled(): boolean {
		return settings.scripts.lastAction.factionMember;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access!";

		return true;
	}

	override initialise() {
		addListener();
	}

	override async execute() {
		await addLastAction(false);
	}

	override async reload() {
		await addLastAction(true);
	}

	override storageKeys(): string[] {
		return ["settings.scripts.lastAction.factionMember"];
	}

	override shouldTriggerEvents(): boolean {
		return true;
	}
}
