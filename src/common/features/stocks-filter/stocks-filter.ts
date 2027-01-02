import "./stocks-filter.css";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { DuoCheckboxValue } from "@common/utilities/dom/elements/checkbox-duo/checkbox-duo.ts";
import { createFilter, duoCheckboxesSection, textSection } from "@common/utilities/dom/filters.ts";
import type { DuoCheckboxState, FilterController } from "@common/utilities/dom/filters.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { filters, settings, stockdata, userdata } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

let filter: FilterController | undefined;

async function initialiseListeners() {
	new MutationObserver((mutations) => {
		// Stock ticks always update several attributes at once.
		if (mutations.length < 3) return;
		filter?.run();
	}).observe(await requireElement("#stockmarketroot [class*='stockMarket___']"), { subtree: true, attributes: true, attributeFilter: ["aria-label"] });
}

interface StocksFilterState {
	enabled: boolean;
	name: string;
	investment: DuoCheckboxState;
	priceGroup: DuoCheckboxState;
}

async function addFilterContainer() {
	const stockMarketRoot = await requireElement("#stockmarketroot");

	filter?.dispose();

	const sections = [
		textSection({
			key: "name",
			title: "Name",
			defaultValue: filters.stocks.name,
			test: (row, name) => {
				if (!name) return true;

				const id = parseInt(row.getAttribute("id")!);
				const stock = stockdata.stocks.find((s) => s.id === id);
				const acronym = (stock?.acronym ?? findElement(".tt-acronym", row, true)?.dataset.acronym)?.toLowerCase();
				const names = name
					.split(",")
					.map((n) => n.trim())
					.filter((n) => !!n);
				return names.some((n) => findElement(`li[class*="stockName___"][aria-label*="${n}" i]`, row, true) || acronym?.includes(n.toLowerCase()));
			},
		}),

		duoCheckboxesSection({
			key: "investment",
			title: "Investment",
			items: ["Owned", "Benefit", "Passive", "Collection Ready"],
			defaults: filters.stocks.investment,
			test: (row, inv) => {
				if (inv.owned === DuoCheckboxValue.YES || inv.owned === DuoCheckboxValue.NO) {
					const isOwned = findElement("p[class*='count___']", row).textContent !== "None";
					if ((isOwned && inv.owned === DuoCheckboxValue.NO) || (!isOwned && inv.owned === DuoCheckboxValue.YES)) return false;
				}
				if (inv.benefit === DuoCheckboxValue.YES || inv.benefit === DuoCheckboxValue.NO) {
					const hasBenefit = !!findElement(".increment.filled", row, true);
					if ((hasBenefit && inv.benefit === DuoCheckboxValue.NO) || (!hasBenefit && inv.benefit === DuoCheckboxValue.YES)) return false;
				}
				if (inv.passive === DuoCheckboxValue.YES || inv.passive === DuoCheckboxValue.NO) {
					const isPassive = !!findElement("[class*='dividendInfo___'] [class*='passive___']", row, true);
					if ((isPassive && inv.passive === DuoCheckboxValue.NO) || (!isPassive && inv.passive === DuoCheckboxValue.YES)) return false;
				}
				if (inv.collectionReady === DuoCheckboxValue.YES || inv.collectionReady === DuoCheckboxValue.NO) {
					const isReady = !!findElement("[class*='active___'][class*='Ready___']", row, true);
					if ((isReady && inv.collectionReady === DuoCheckboxValue.NO) || (!isReady && inv.collectionReady === DuoCheckboxValue.YES)) return false;
				}
				return true;
			},
		}),

		duoCheckboxesSection({
			key: "priceGroup",
			title: "Price",
			items: hasAPIData() ? [{ id: "Price", indicator: "icon" }, "Profit"] : [{ id: "Price", indicator: "icon" }],
			defaults: filters.stocks.price,
			test: (row, pg) => {
				if (pg.price === DuoCheckboxValue.YES || pg.price === DuoCheckboxValue.NO) {
					const isUp = !!findElement("[class*='changePrice___'] [class*='up___']", row, true);
					if ((isUp && pg.price === DuoCheckboxValue.NO) || (!isUp && pg.price === DuoCheckboxValue.YES)) return false;
				}

				if (pg.profit === DuoCheckboxValue.YES || pg.profit === DuoCheckboxValue.NO) {
					if (!hasAPIData() || !settings.apiUsage.user.stocks) return true;
					const id = parseInt(row.getAttribute("id")!);
					const stock = stockdata.stocks.find((s) => s.id === id);
					if (!stock) return true;

					const userStock = userdata.stocks.find((s) => s.id === id);
					if (!userStock) return false;

					const currentPrice = stock.market.price * userStock.shares;
					const boughtPrice = userStock.transactions
						.map(({ shares, price }) => shares * price)
						.reduce((total, transactionTotal) => total + transactionTotal, 0);
					const hasProfit = currentPrice > boughtPrice;

					if ((hasProfit && pg.profit === DuoCheckboxValue.NO) || (!hasProfit && pg.profit === DuoCheckboxValue.YES)) return false;
				}

				return true;
			},
		}),
	];

	filter = createFilter<StocksFilterState>({
		rowSelector: "#stockmarketroot ul[class*='stock___']",
		container: {
			title: "Stocks Filter",
			class: "mt10 mb10",
			previousElement: stockMarketRoot.firstElementChild!,
			compact: true,
		},
		statisticsLabel: "stocks",
		enabled: filters.stocks.enabled,
		sections,
		onStateChange: async (state) => {
			await ttStorage.change({
				filters: {
					stocks: {
						enabled: state.enabled,
						name: state.name,
						investment: state.investment,
						price: { price: state.priceGroup.price, profit: state.priceGroup.profit ?? DuoCheckboxValue.BOTH },
					},
				},
			});
		},
		presets: { key: "stocks" },
	});

	await filter.run();
}

export default class StocksFilterFeature extends Feature {
	constructor() {
		super("Stocks Filter", "stocks");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.stocks.filter;
	}

	override async initialise() {
		await initialiseListeners();
	}

	override async execute() {
		await addFilterContainer();
	}

	override storageKeys() {
		return ["settings.pages.stocks.filter"];
	}
}
