import { ITEM_RESOLVER } from "@common/utilities/context.ts";
import { getHashParameters } from "@common/utilities/dom/dom.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";
import { mount, unmount } from "svelte";
import BazaarMarketBox from "./bazaar-market-box.svelte";

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.ITEMMARKET_ITEMS, ({ item }) => displayBazaars(item));
	addCustomListener(EVENT_CHANNELS.ITEMMARKET_CATEGORY_ITEMS, removeExistingBox);
}

async function startFeature() {
	const params = getHashParameters();
	if (!params.has("itemID")) return;

	const id = parseInt(params.get("itemID")!);
	if (!id) return;

	await displayBazaars(id);
}

let bazaarMarketBox: unknown;
let pendingItemId: number;
let latestRequest = 0;

async function displayBazaars(itemId: number, retry = 0) {
	const item = ITEM_RESOLVER.getStaticItem(itemId);
	if (!item) return;

	pendingItemId = itemId;
	const request = ++latestRequest;

	const anchor = await requireElement("[class*='sellerList___']");

	if (request !== latestRequest || pendingItemId !== itemId) {
		return;
	}

	removeExistingBox();
	bazaarMarketBox = mount(BazaarMarketBox, {
		target: anchor.parentElement!,
		anchor,
		props: { item },
	});

	// For some reason the element sometimes gets disconnected immediately, without even triggering a MutationObserver.
	if (retry < 3) {
		const marketBox = anchor.previousElementSibling!;
		setTimeout(() => {
			if (marketBox.isConnected || !anchor.isConnected || request !== latestRequest || pendingItemId !== itemId) return;

			void displayBazaars(itemId, retry++);
		});
	}
}

function removeExistingBox() {
	if (bazaarMarketBox) void unmount(bazaarMarketBox);
}

export default class BazaarMarketFeature extends Feature {
	constructor() {
		super("Bazaar Market", "item market");
	}

	override async requirements() {
		if (!settings.external.tornw3b) return "TornW3B not enabled.";

		return true;
	}

	override isEnabled() {
		return settings.pages.itemmarket.bazaars;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys() {
		return ["settings.pages.itemmarket.bazaars"];
	}
}
