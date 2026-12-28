import { ITEM_RESOLVER } from "@common/utilities/context.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { addXHRListener } from "@common/utilities/dom/injecting/listeners.ts";
import { requireItemsLoaded } from "@common/utilities/dom/requires.ts";
import { EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { getPageStatus, isInfiniteUsageItem } from "@common/utilities/torn.ts";

interface ActionItem {
	item: string;
}

const pendingActions: { [key: string]: ActionItem } = {};

export function setupItemPage() {
	addXHRListener(({ detail }) => {
		const { page, xhr } = detail;
		if (page !== "item") return;

		const params = new URLSearchParams(xhr.requestBody);
		const step = params.get("step") ?? "";

		if ("json" in detail) {
			const { json } = detail;

			if (isUseItem(step, json)) {
				if (!json.success) return;

				if (params.get("step") !== "useItem") return;
				// if (params.has("fac") && params.get("fac") !== "0") return;

				if (json.items) {
					if (json.items.itemAppear) {
						json.items.itemAppear
							.filter((item): item is { ID: string; qty: string; type: string } => !("isMoney" in item))
							.forEach((item) => {
								triggerCustomListener(EVENT_CHANNELS.ITEM_AMOUNT, { item: parseInt(item.ID), amount: parseInt(item.qty), reason: "usage" });
							});
					}
					if (json.items.itemDisappear) {
						for (const item of json.items.itemDisappear) {
							triggerCustomListener(EVENT_CHANNELS.ITEM_AMOUNT, {
								item: parseInt(item.ID),
								amount: -parseInt(item.qty),
								reason: "usage",
							});
						}
					}
				} else {
					const itemId = parseInt(params.get("itemID")!);

					if (!isInfiniteUsageItem(itemId)) {
						triggerCustomListener(EVENT_CHANNELS.ITEM_AMOUNT, {
							item: itemId,
							amount: -1,
							reason: "usage",
							loaned: params.has("loaned", "1"),
						});
					}
				}
			} else if (isSendItemAction(step, json)) {
				if (!json.success) return;

				const actionId = "confirm" in json ? json.itemID : params.get("XID")!;
				const item = "confirm" in json ? params.get("itemID")! : pendingActions[actionId].item;
				const amount = json.amount;

				if ("confirm" in json) pendingActions[actionId] = { item };
				else {
					delete pendingActions[actionId];

					triggerCustomListener(EVENT_CHANNELS.ITEM_AMOUNT, { item: parseInt(item), amount: -amount, reason: "sending" });
				}
			} else if (json && ["getCategoryList", "getNotAllItemsListWithoutGroups", "getItemsListByItemId", "getSearchList"].includes(step)) {
				const tab = getCurrentTab();
				if (!tab) return;

				new MutationObserver((_mutations, observer) => {
					if (findElement("li.ajax-item-loader", true)) return;

					triggerCustomListener(EVENT_CHANNELS.ITEM_ITEMS_LOADED, { tab, initial: false });

					observer.disconnect();
				}).observe(tab, { subtree: true, childList: true });
			}
		} else if (step === "actionForm") {
			const action = params.get("action");

			if (action === "equip") {
				const responseElement = elementBuilder({ type: "div", html: xhr.response });
				const textElement = findElement("h5, [data-status]", responseElement, true);

				if (textElement) {
					const text = textElement.textContent.trim();

					const regexResult = text.match(/You (unequipped|equipped) your (.*)\./i);
					if (regexResult) {
						const itemName = regexResult[2];
						const equipAction = regexResult[1];

						const item = ITEM_RESOLVER.findItem((item) => item.name === itemName);
						if (!item) return;

						triggerCustomListener(EVENT_CHANNELS.ITEM_EQUIPPED, { equip: equipAction === "equipped", item: item.id });
					}
				}
			}
		}
	});

	requireItemsLoaded()
		.then(() => {
			for (const icon of findAllElements("#categoriesList > li:not(.no-items):not(.m-show):not(.hide)")) {
				icon.addEventListener("click", async () => {
					await requireItemsLoaded();

					triggerCustomListener(EVENT_CHANNELS.ITEM_SWITCH_TAB, { tab: icon.dataset.type! });
				});
			}

			const tab = getCurrentTab();
			if (tab) {
				triggerCustomListener(EVENT_CHANNELS.ITEM_ITEMS_LOADED, { tab, initial: false });
			}
		})
		.catch((reason) => {
			if (!getPageStatus().access) return;

			logger.error("Failed to properly load the item page.", reason);
		});
}

function getCurrentTab() {
	return findElement("ul.items-cont.tab-menu-cont[style='display: block;'], ul.items-cont.tab-menu-cont:not([style])", true);
}

export interface TornInternalUseItemSuccess {
	action?: "useItem";
	inputs?: [];
	links: { title: string; url: string; class: string; attr: string }[];
	success: true;
	text: string;
	itemBloodBag?: string;
	itemCreate?: true;
	itemID?: string;
	items?: {
		itemAppear: ({ ID: string; qty: string; type: string } | { moneyGain: string; isMoney: true })[];
		itemDisappear: { ID: string; qty: string; type: string }[];
	};
}
export type TornInternalUseItem =
	| {
			success: false;
			text: string;
	  }
	| TornInternalUseItemSuccess;

export function isUseItem(step: string, _json: any): _json is TornInternalUseItem {
	return step === "useItem";
}

type TornInternalSendItemAction =
	| {
			amount: number;
			confirm: true;
			itemID: number;
			success: boolean;
			tag: string;
			text: string;
			title: string;
			userID: string;
	  }
	| {
			amount: number;
			count: number;
			nextItemID: number;
			success: boolean;
			text: string;
	  };

function isSendItemAction(step: string, _json: any): _json is TornInternalSendItemAction {
	return step === "sendItemAction";
}

export interface TornInternalGetCategoryList {
	count: number;
	html: string;
	list: {
		ID: number;
		Qty: number;
		SellTotal: string;
		armoryID: number;
		donating: boolean;
		equipActionPosition: "use";
		equipSlot: number;
		equiped: number;
		factionID: number;
		factionItem: boolean;
		isEquippable: boolean;
		isUnique: number;
		itemID: number;
		name: string;
		rowKey: string;
		sell: number;
		sendAvailable: boolean;
		sortkey: string;
		type2: string;
		untradable: 0 | 1;
		use: { action: "use"; XID: number; title: "Use" };
	}[];
	// oxlint-disable-next-line typescript/no-redundant-type-constituents
	prevtotal: unknown | null;
	start: number;
	total: number;
}
