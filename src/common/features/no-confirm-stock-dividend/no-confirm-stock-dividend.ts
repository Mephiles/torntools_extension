import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { displayAlert } from "@common/utilities/dom/alerts.ts";
import { isElement } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";

interface Dividends {
	status: string;
	bonus: { default: string; current: string };
	progress: { total: number; current: number };
}

interface WithdrawDividendSuccess {
	success: true;
	withdrawnBonus: string;
	stocks: { id: number; dividends: Dividends }[];
}

interface WithdrawDividendFailure {
	success: false;
	error?: string;
}

export function getDividendStatus(dividends: Pick<Dividends, "progress">) {
	return `Ready in ${Math.max(dividends.progress.total - dividends.progress.current, 0)} days`;
}

export function getDividendTabLabel(bonus: string, status: string) {
	return `Dividend: ${bonus}. Status: ${status}`;
}

function initialiseListeners() {
	document.addEventListener("click", handleClick, true);
}

function handleClick(event: MouseEvent) {
	if (!isElement(event.target)) return;

	const tab = event.target.closest<HTMLElement>("li[data-name='dividendTab']");
	if (!tab?.getAttribute("aria-label")?.includes("Ready for collection")) return;

	const stockId = parseInt(tab.closest<HTMLElement>("ul[class*='stock___']")?.id ?? "");
	if (Number.isNaN(stockId)) return;

	event.preventDefault();
	event.stopPropagation();

	void withdrawDividend(tab, stockId);
}

async function withdrawDividend(tab: HTMLElement, stockId: number) {
	const body = new URLSearchParams();
	body.set("stockId", stockId.toString());

	try {
		const result = await fetchData<WithdrawDividendSuccess | WithdrawDividendFailure>("torn_direct", {
			action: "page.php",
			method: "POST",
			params: { sid: "StockMarket", step: "withdrawDividend" },
			body,
		});

		if (!result.success) {
			displayAlert({ type: "error", title: "Stock Dividend", text: result.error ?? "Couldn't collect the dividend." });
			return;
		}

		updateTab(tab, stockId, result);
		displayAlert({ type: "success", title: "Stock Dividend", text: `Collected ${result.withdrawnBonus}.` });
	} catch (cause) {
		logger.error("Failed to collect the stock dividend.", cause);
		displayAlert({ type: "error", title: "Stock Dividend", text: getErrorMessage(cause) });
	}
}

function getErrorMessage(cause: unknown) {
	if (typeof cause === "object" && cause !== null && "error" in cause && typeof cause.error === "string") return cause.error;
	return "Couldn't collect the dividend.";
}

function updateTab(tab: HTMLElement, stockId: number, result: WithdrawDividendSuccess) {
	const dividends = result.stocks.find((stock) => stock.id === stockId)?.dividends;
	if (!dividends) return;

	const status = getDividendStatus(dividends);

	const statusElement = findElement("[class*='dividendInfo___'] p:last-child", tab, true);
	if (statusElement) {
		statusElement.textContent = status;
		statusElement.className = statusElement.className
			.split(" ")
			.filter((name) => !name.startsWith("Ready"))
			.join(" ");
	}

	tab.setAttribute("aria-label", getDividendTabLabel(dividends.bonus.current, status));
}

export default class StockDividendNoConfirmFeature extends Feature {
	constructor() {
		super("Stock Dividend No Confirm", "stocks");
	}

	override isEnabled() {
		return settings.scripts.noConfirm.stockDividend;
	}

	override initialise() {
		initialiseListeners();
	}

	override storageKeys() {
		return ["settings.scripts.noConfirm.stockDividend"];
	}
}
