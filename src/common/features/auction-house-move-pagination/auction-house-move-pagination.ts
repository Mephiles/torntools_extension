import { requireElementOptionally } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.AUCTION_SWITCH_TYPE, movePagination);
}

async function movePagination() {
	const pagination = await requireElementOptionally(".tabContent[aria-expanded='true'] .pagination-wrap");
	if (!pagination?.previousElementSibling) return;

	pagination.parentElement!.insertBefore(pagination, pagination.parentElement!.firstElementChild!);
}

export default class AuctionHouseMovePaginationFeature extends Feature {
	constructor() {
		super("Auction House Move Pagination", "auction");
	}

	override isEnabled() {
		return settings.pages.auction.movePagination;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await movePagination();
	}

	override storageKeys() {
		return ["settings.pages.auction.movePagination"];
	}
}
