import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import type { FullItem, ItemResolver, StaticItem } from "@common/utilities/connections/torn-api/items.types.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { millisToNewDay } from "@common/utilities/torn.ts";
import type { TornItem } from "tornapi-typescript";

export const ScriptItemResolver: ItemResolver & {
	items: TornItem[];
	itemsMap: Record<number, TornItem>;
	loadItems: () => Promise<void>;
} = {
	items: [],
	itemsMap: {},
	loadItem(id: number): StaticItem | FullItem | null {
		return this.getFullItem(id) ?? this.getStaticItem(id);
	},
	findItem(matcher: (item: StaticItem | FullItem) => boolean): FullItem | null {
		return this.getAllFullItems().find(matcher) ?? null;
	},
	getStaticItem(id: number): StaticItem | null {
		return this.getFullItem(id);
	},
	hasFullItems: () => true,
	getFullItem(id: number): FullItem | null {
		if (!Object.keys(this.itemsMap).length) {
			throw new Error("no items loaded");
		}

		return id in this.itemsMap ? (this.itemsMap[id] as FullItem) : null;
	},
	async loadItems() {
		if (ttCache.hasValue("static-data", "items-map")) {
			const map = ttCache.get("static-data", "items-map");
			this.items = Object.values(map);
			this.itemsMap = map;
			return;
		}

		const data = await fetchData<PGTornToolsStaticItemsResponse>("playground_torntools", { section: "static-items" });
		const itemsMap = data.items.reduce<Record<number, TornItem>>((acc, item) => {
			acc[item.id] = item;
			return acc;
		}, {});

		this.items = Object.values(itemsMap);
		this.itemsMap = itemsMap;
		ttCache.set({ "static-data": { "items-map": itemsMap } }, millisToNewDay());
	},
	getAllFullItems(): FullItem[] {
		return this.items as FullItem[];
	},
	getAllStaticItems(): StaticItem[] {
		return this.getAllFullItems();
	},
};

interface PGTornToolsStaticItemsResponse {
	items: TornItem[];
}
