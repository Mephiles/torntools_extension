import "./quick-items.css";
import { isUseItem } from "@common/pages/item-page.ts";
import type { TornInternalGetCategoryList } from "@common/pages/item-page.ts";
import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { ITEM_RESOLVER } from "@common/utilities/context.ts";
import { elementBuilder, findParent, mobile, tablet } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireContent, requireItemsLoaded } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";
import { quick, settings } from "@common/utilities/storage/database.ts";
import { getEquipPosition, getPageStatus, isEquipable } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { calculateAndShowTotalValueInQuickItems, shouldDisplayOpenedValue } from "@features/opened-supply-pack-value/opened-supply-pack-value.ts";
import {
	buildResponseLinks,
	createQuickDragHandlers,
	createQuickItemsController,
	formatResponseTimers,
	initialiseQuickItems,
} from "@features/quick-items/shared/quick-items-common.ts";
import type { QuickItem, QuickItemId, UseContext } from "@features/quick-items/shared/quick-items-common.ts";
import { executeSpecialAction, isSpecialAction } from "@features/quick-items/shared/special-actions.ts";
import type { MedicalItemsSource } from "@features/quick-items/shared/special-actions.ts";

let controller: ReturnType<typeof createQuickItemsController> | undefined;

const medicalSource: MedicalItemsSource = {
	loadFromDOM: () => {
		const medicalList = findElement("#medical-items[data-all='1']", true);
		if (!medicalList) return null;

		return findAllElements("li[data-item][data-qty]", medicalList).map((row) => ({
			id: parseInt(row.dataset.item!),
			quantity: parseInt(row.dataset.qty!),
		}));
	},
	loadDirectly: async () => {
		const body = new URLSearchParams();
		body.set("step", "getCategoryList");
		body.set("itemName", "Medical");
		body.set("start", "0");

		const response = await fetchData<TornInternalGetCategoryList>("torn_direct", { action: "item.php", method: "POST", body });
		return response.list.map(({ ID: id, Qty: quantity }) => ({ id, quantity }));
	},
};

function initialiseListeners() {
	initialiseQuickItems();

	addCustomListener(EVENT_CHANNELS.ITEM_SWITCH_TAB, setupQuickDragListeners);
	addCustomListener(EVENT_CHANNELS.ITEM_ITEMS_LOADED, ({ tab }) => {
		setupOverlayItems(tab);
		controller?.refreshEditListeners();
	});
	addCustomListener(EVENT_CHANNELS.ITEM_EQUIPPED, ({ item, equip }) => updateEquippedItem(item, equip));
}

async function loadQuickItems() {
	controller = createQuickItemsController({
		title: "Quick Items",
		nextElement: () => findElement(".equipped-items-wrap"),
		savedItems: () => quick.items,
		getOverlayItems: () => [
			...findAllElements("#categoriesItem:not(.no-items)").filter((category) =>
				["Temporary", "Medical", "Drug", "Energy Drink", "Alcohol", "Candy", "Booster", "Other", "Supply Pack"].includes(category.dataset.type!),
			),
			...findAllElements("ul.items-cont:not(.no-items)"),
		],
		getSourceItems: () =>
			findAllElements("ul.items-cont[aria-expanded='true'] > li").filter((item) => allowQuickItem(parseInt(item.dataset.item!), item.dataset.category!)),
		parseSourceItem: (element) => {
			const target = findParent(element, { hasAttribute: "data-item" });
			if (!target) return null;

			return { id: parseInt(target.dataset.item!) };
		},
		storageKey: "items",
		allowQuickItem,
		useQuickItem: async (item, context) => {
			if (isSpecialAction(item.id)) {
				await executeSpecialAction(item.id, {
					responseWrap: context.responseWrap,
					useItem: (id) => useQuickItem({ id }, context),
					source: medicalSource,
				});
			} else {
				await useQuickItem(item, context);
			}
		},
	});

	await requireContent();

	controller.create();

	requireItemsLoaded().then(() => setupQuickDragListeners());
}

async function useQuickItem({ id }: QuickItem, context: UseContext) {
	const { itemWrap, responseWrap, innerContent } = context;
	const itemId = id as number;
	const staticItem = ITEM_RESOLVER.getStaticItem(itemId);
	const equipItem = isEquipable(itemId, staticItem?.type ?? "");
	const equipPosition = equipItem ? getEquipPosition(itemId, staticItem?.sub_type ?? "") : false;

	const body = new URLSearchParams();
	if (equipItem) {
		body.set("step", "actionForm");
		body.set("confirm", "1");
		body.set("action", "equip");
		body.set("id", "1");
		body.set("item", itemId.toString());
		body.set("item_id", itemId.toString());
		body.set("type", String(equipPosition));
	} else {
		body.set("step", "useItem");
		body.set("id", itemId.toString());
		body.set("itemID", itemId.toString());
	}

	fetchData("torn_direct", { action: "item.php", method: "POST", body }).then(async (result) => {
		if (typeof result === "object" && isUseItem(body.get("step")!, result)) {
			const links = buildResponseLinks(result.success && result.links ? result.links : []);

			responseWrap.style.display = "block";
			responseWrap.textContent = "";
			responseWrap.appendChild(
				elementBuilder({
					type: "div",
					class: "action-wrap use-act use-action",
					children: [
						elementBuilder({
							type: "form",
							dataset: { action: "useItem" },
							attributes: { method: "post" },
							children: [
								elementBuilder({ type: "p", html: result.text }),
								elementBuilder({ type: "p", children: links }),
								elementBuilder({ type: "div", class: "clear" }),
							],
						}),
					],
				}),
			);

			if (result.success) {
				if (shouldDisplayOpenedValue(itemId)) {
					calculateAndShowTotalValueInQuickItems(result, responseWrap);
				}

				if (result.items) {
					if (result.items.itemAppear) {
						result.items.itemAppear
							.filter((item) => "ID" in item)
							.forEach((item) => {
								triggerCustomListener(EVENT_CHANNELS.ITEM_AMOUNT, {
									item: parseInt(item.ID),
									amount: parseInt(item.qty),
									reason: "usage",
								});
							});
					}
					if (result.items.itemDisappear) {
						for (const item of result.items.itemDisappear) {
							triggerCustomListener(EVENT_CHANNELS.ITEM_AMOUNT, {
								item: parseInt(item.ID),
								amount: -parseInt(item.qty),
								reason: "usage",
							});
						}
					}
				} else {
					triggerCustomListener(EVENT_CHANNELS.ITEM_AMOUNT, { item: itemId, amount: -1, reason: "usage" });
				}
			}

			formatResponseTimers(responseWrap);
		} else {
			responseWrap.style.display = "block";
			responseWrap.innerHTML = result;

			if (/ (un)?equipped /.test(result))
				findAllElements(`.item.equipped[data-equip-position="${equipPosition}"]`, innerContent).forEach((x) => x.classList.remove("equipped"));
			if (result.includes(" equipped ")) itemWrap.classList.add("equipped");
		}
	});
}

function setupQuickDragListeners() {
	const enableDrag = !mobile && !tablet;
	if (!enableDrag) return;

	const dragHandlers = createQuickDragHandlers({
		containerId: "quickItems",
		resolveQuickItem: (target) => {
			const itemRow = target.closest<HTMLElement>("li[data-item]");
			return itemRow ? parseInt(itemRow.dataset.item!) : null;
		},
		addQuickItem: (item, temporary) => controller!.addQuickItem(item, temporary),
		saveQuickItems: () => controller!.saveQuickItems(),
	});

	for (const item of findAllElements(".items-cont[aria-expanded=true] > li[data-item]")) {
		if (!allowQuickItem(parseInt(item.dataset.item!), item.dataset.category!)) continue;

		const titleWrap = findElement(".title-wrap", item);
		if (titleWrap.hasAttribute("draggable")) continue;

		titleWrap.setAttribute("draggable", "true");
		titleWrap.addEventListener("dragstart", dragHandlers.onDragStart);
		titleWrap.addEventListener("dragend", dragHandlers.onDragEnd);
	}
}

function allowQuickItem(id: QuickItemId, category: string | null) {
	return (
		["Medical", "Drug", "Energy Drink", "Alcohol", "Candy", "Booster"].includes(category ?? "") ||
		(typeof id === "number" &&
			[
				// Temporary Items
				220, 221, 222, 226, 229, 239, 242, 246, 256, 257, 392, 394, 581, 463, 464, 465, 611, 616, 742, 814, 833, 840, 1042, 1205,
				// Supply Packs
				283, 364, 365, 369, 370, 588, 817, 818, 1057, 1078, 1079, 1080, 1081, 1082, 1083, 1112, 1113, 1114, 1115, 1116, 1117, 1118, 1119, 1120, 1121,
				1122, 1239, 1293, 1298,
				// Box Of Tissues
				403,
			].includes(id)) ||
		isSpecialAction(id)
	);
}

function updateEquippedItem(id: number, isEquip: boolean) {
	const equipPosition = getEquipPosition(id, ITEM_RESOLVER.getStaticItem(id)?.sub_type ?? "");
	findAllElements(`.item.equipped[data-equip-position="${equipPosition}"]`).forEach((x) => x.classList.remove("equipped"));

	if (isEquip && findElement(`.item[data-id="${id}"]`, true)) findElement(`.item[data-id="${id}"]`).classList.add("equipped");
}

function setupOverlayItems(tab: Element) {
	for (const item of findAllElements("li[data-item][data-category]", tab)) {
		if (allowQuickItem(parseInt(item.dataset.item!), item.dataset.category!)) continue;

		item.classList.add("tt-overlay-ignore");
	}
}

export default class QuickItemsFeature extends Feature {
	constructor() {
		super("Quick Items", "items");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.items.quickItems;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await loadQuickItems();
	}

	override storageKeys() {
		return ["settings.pages.items.quickItems"];
	}
}
