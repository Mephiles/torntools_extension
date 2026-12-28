import "./bank-investment-info.css";
import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { createContainer } from "@common/utilities/dom/containers.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import type { BaseElement } from "@common/utilities/dom/elements/base-element.d.ts";
import { createTable, stringCellRenderer } from "@common/utilities/dom/elements/table/table.ts";
import type { TableColumnDef, TableElement } from "@common/utilities/dom/elements/table/table.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { formatNumber, roundNearest } from "@common/utilities/formatting.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus, millisToNewDay } from "@common/utilities/torn.ts";
import { noop } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";
import type { TornBank, TornBankResponse } from "tornapi-typescript";

interface MoneyInfo {
	total: number;
	daily: number;
}

interface BankTableRowData {
	period: string;
	regular: MoneyInfo;
	tciOnly: MoneyInfo;
	meritsOnly: MoneyInfo;
	meritsAndTci: MoneyInfo;
}

const DAYS_IN_YEAR = 365;
let balance = 2_000_000_000;
const PERIOD_TYPE = {
	ONE_WEEK: "1w",
	TWO_WEEKS: "2w",
	ONE_MONTH: "1m",
	TWO_MONTHS: "2m",
	THREE_MONTHS: "3m",
} as const;
type PERIOD_TYPE = (typeof PERIOD_TYPE)[keyof typeof PERIOD_TYPE];
const PERIOD_DESC: Record<PERIOD_TYPE, string> = {
	[PERIOD_TYPE.ONE_WEEK]: "1 Week",
	[PERIOD_TYPE.TWO_WEEKS]: "2 Weeks",
	[PERIOD_TYPE.ONE_MONTH]: "1 Month",
	[PERIOD_TYPE.TWO_MONTHS]: "2 Months",
	[PERIOD_TYPE.THREE_MONTHS]: "3 Months",
};
const INVESTMENTS_BONUSES = {
	TCI: "tci",
	MERIT: "merit",
} as const;
type INVESTMENTS_BONUSES = (typeof INVESTMENTS_BONUSES)[keyof typeof INVESTMENTS_BONUSES];
const DAYS: Record<PERIOD_TYPE, number> = {
	[PERIOD_TYPE.ONE_WEEK]: 7,
	[PERIOD_TYPE.TWO_WEEKS]: 14,
	[PERIOD_TYPE.ONE_MONTH]: 30,
	[PERIOD_TYPE.TWO_MONTHS]: 60,
	[PERIOD_TYPE.THREE_MONTHS]: 90,
};
const BONUSES_RATIO: Record<INVESTMENTS_BONUSES, number> = {
	[INVESTMENTS_BONUSES.TCI]: 0.1,
	[INVESTMENTS_BONUSES.MERIT]: 0.5,
};
let investmentTable: TableElement<BankTableRowData>, bestPeriod: string;

function bankMoneyCellRenderer(bankMoneyData: MoneyInfo): BaseElement {
	const element = elementBuilder({
		type: "div",
		class: "bank-investment-money-cell-wrapper",
		children: [
			elementBuilder({
				type: "div",
				class: "bank-investment-money-cell-total",
				text: formatNumber(bankMoneyData.total, { currency: true }),
			}),
			elementBuilder({
				type: "div",
				class: "bank-investment-money-cell-per-day",
				text: formatNumber(bankMoneyData.daily, { currency: true }),
				attributes: { title: "Profit per day." },
			}),
		],
	});

	return {
		element,
		dispose: noop,
	};
}

function createBankInvestmentContainer(bankAprInfo: TornBank[], delimiter: HTMLElement) {
	const tableColumnsDefs: TableColumnDef<BankTableRowData>[] = [
		{
			id: "period",
			title: "Period",
			width: 120,
			sortable: false,
			cellRenderer: stringCellRenderer,
		},
		{
			id: "regular",
			title: "Regular",
			width: 110,
			sortable: false,
			cellRenderer: bankMoneyCellRenderer,
		},
		{
			id: "tciOnly",
			title: "TCI Only",
			width: 110,
			sortable: false,
			cellRenderer: bankMoneyCellRenderer,
		},
		{
			id: "meritsOnly",
			title: "10/10 Merits Only",
			width: 115,
			sortable: false,
			cellRenderer: bankMoneyCellRenderer,
		},
		{
			id: "meritsAndTci",
			title: "10/10 Merits + TCI",
			width: 125,
			sortable: false,
			cellRenderer: bankMoneyCellRenderer,
		},
	];
	const tableRowsData = Object.values(PERIOD_TYPE).map((period) => _createRow(period));
	bestPeriod = tableRowsData.reduce((maxRow, row) => (row.regular.daily > maxRow.regular.daily ? row : maxRow), tableRowsData[0]).period;

	investmentTable = createTable(tableColumnsDefs, tableRowsData, {
		rowClass: (rowData) => (rowData.period === bestPeriod ? "tt-bank-investment-selected-row" : ""),
		stretchColumns: true,
	});

	const moneyInput = elementBuilder({
		type: "div",
		class: "tt-bank-investment-balance-input",
		children: [
			elementBuilder({
				type: "label",
				text: "Amount: ",
				children: [
					elementBuilder({
						type: "input",
						attributes: { type: "number", value: balance.toString() },
						events: {
							input: (e) => {
								balance = (e.target as HTMLInputElement).valueAsNumber;
								updateInvestmentTable();
							},
						},
					}),
				],
			}),
		],
	});

	const { content } = createContainer("Bank Investment", { previousElement: delimiter });
	content.appendChild(moneyInput);
	content.appendChild(investmentTable.element);

	function _createRow(period: PERIOD_TYPE): BankTableRowData {
		return {
			period: PERIOD_DESC[period],
			regular: _getMoneyInfo(period, []),
			tciOnly: _getMoneyInfo(period, [INVESTMENTS_BONUSES.TCI]),
			meritsOnly: _getMoneyInfo(period, [INVESTMENTS_BONUSES.MERIT]),
			meritsAndTci: _getMoneyInfo(period, [INVESTMENTS_BONUSES.TCI, INVESTMENTS_BONUSES.MERIT]),
		};
	}

	function _getMoneyInfo(period: PERIOD_TYPE, bonuses: INVESTMENTS_BONUSES[]): MoneyInfo {
		const info = bankAprInfo.find((i) => i.days === DAYS[period]);
		if (!info) return { total: -1, daily: -1 };

		const totalBonusRatio = bonuses.reduce((total, bonus) => total * (1 + BONUSES_RATIO[bonus]), 1);
		const aprWithBonus = (info.rate / 100) * totalBonusRatio;
		const profitPerDayRatio = (aprWithBonus / DAYS_IN_YEAR) * DAYS[period];

		const total = roundNearest(+profitPerDayRatio.toFixed(4) * balance, 1);
		const daily = +(total / DAYS[period]).toFixed();

		return {
			total,
			daily,
		};
	}

	function updateInvestmentTable() {
		const tableRowsData = Object.values(PERIOD_TYPE).map((period) => _createRow(period));
		bestPeriod = tableRowsData.reduce((maxRow, row) => (row.regular.daily > maxRow.regular.daily ? row : maxRow), tableRowsData[0]).period;
		investmentTable.updateData(tableRowsData);
	}
}

async function initialize() {
	const delimiter = await requireElement(".content-wrapper > .delimiter-999");

	let response: TornBank[];
	if (ttCache.hasValue("bank-interest-v2")) {
		response = ttCache.get("bank-interest-v2")!;
	} else {
		response = (await fetchData<TornBankResponse>("tornv2", { section: "torn", selections: ["bank"] })).bank;

		ttCache.set({ "bank-interest-v2": response }, millisToNewDay());
	}

	createBankInvestmentContainer(response, delimiter);
}

export default class BankInvestmentInfoFeature extends Feature {
	constructor() {
		super("Bank Investment Info", "bank");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.bank.investmentInfo;
	}

	override async execute() {
		await initialize();
	}

	override storageKeys() {
		return ["settings.pages.bank.investmentInfo"];
	}
}
