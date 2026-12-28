import { displayAlert } from "@common/utilities/dom/alerts.ts";
import { getHashParameters, getSearchParameters } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { convertToNumber, formatNumber } from "@common/utilities/formatting.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getMoneyOnHand, getPage, REACT_UPDATE_VERSIONS, updateReactInput } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import type { ParsedAmount } from "./url-fill-amounts.ts";
import { limitDeposit, limitWithdraw, parseAmount } from "./url-fill-amounts.ts";

interface VaultInputs {
	deposit: HTMLInputElement;
	withdraw: HTMLInputElement;
}

function handleFilledUrl() {
	const page = getPage();
	const params = getSearchParameters();

	if (page === "profiles" && params.has("send-money")) {
		const money = parseInt(params.get("send-money")!);
		const message = params.get("send-money-message")!;

		void prefillSendMoney(money, message);
	} else if (page === "properties") {
		void prefillVault();
	}
}

async function prefillSendMoney(amount: number, message: string) {
	const moneyButton = await requireElement(".profile-button-sendMoney");
	moneyButton.click();

	await requireElement(".input-money");
	updateReactInput(findElement<HTMLInputElement>(".input-money"), amount);
	updateReactInput(findElement<HTMLInputElement>(".send-cash-message-input"), message);
}

async function prefillVault() {
	if (getPage() !== "properties") return;

	const hashParams = getHashParameters();
	if (hashParams.get("p") !== "options" || hashParams.get("tab") !== "vault") return;

	const params = getSearchParameters();
	const deposit = parseAmount(params.get("deposit"));
	const withdraw = parseAmount(params.get("withdraw"));
	if (!deposit && !withdraw) return;

	await requireElement(".vault-opt .input-money-group");

	const inputs = getVaultInputs();
	if (!inputs) {
		logger.warn("URL Fill couldn't find the property vault inputs.");
		return;
	}

	if (deposit) fillVaultDeposit(inputs, deposit);
	if (withdraw) fillVaultWithdraw(inputs, withdraw);
}

function getVaultInputs(): VaultInputs | null {
	const groups = findAllElements(".vault-opt .input-money-group");
	if (groups.length < 2) return null;

	const withdraw = findElement<HTMLInputElement>("input.input-money:not([type='hidden'])", groups[0]);
	const deposit = findElement<HTMLInputElement>("input.input-money:not([type='hidden'])", groups[1]);

	return { deposit, withdraw };
}

function fillVaultDeposit({ deposit, withdraw }: VaultInputs, requested: ParsedAmount) {
	const cash = getMoneyOnHand();
	const { amount, wanted, room } = limitDeposit(requested, cash, getVaultBalance(withdraw), getVaultCapacity(deposit));

	if (amount <= 0) {
		displayAlert({
			type: "warning",
			title: "Property vault",
			text: `${room <= 0 ? "Your vault is full" : "You don't have any cash on hand"}, so nothing was filled in.`,
		});
		return;
	}

	setMoneyInput(deposit, amount);

	if (amount < wanted) {
		const limits = [`${formatNumber(room, { currency: true })} of vault space`];
		if (Number.isFinite(cash)) limits.unshift(`${formatNumber(cash, { currency: true })} on hand`);

		displayAlert({
			type: "info",
			title: "Property vault",
			text: `Filled in ${formatNumber(amount, { currency: true })} instead of ${formatNumber(wanted, { currency: true })} because you only have ${limits.join(" and ")}.`,
		});
	}
}

function fillVaultWithdraw({ withdraw }: VaultInputs, requested: ParsedAmount) {
	const vaultBalance = getVaultBalance(withdraw);

	const { amount, wanted } = limitWithdraw(requested, vaultBalance);

	if (amount <= 0) {
		displayAlert({ type: "warning", title: "Property vault", text: "Your vault is empty, so nothing was filled in." });
		return;
	}

	setMoneyInput(withdraw, amount);

	if (amount < wanted) {
		displayAlert({
			type: "info",
			title: "Property vault",
			text: `Filled in ${formatNumber(amount, { currency: true })} instead of ${formatNumber(wanted, { currency: true })} because your vault only holds ${formatNumber(vaultBalance, { currency: true })}.`,
		});
	}
}

function setMoneyInput(input: HTMLInputElement, amount: number) {
	updateReactInput(input, amount, { version: REACT_UPDATE_VERSIONS.DOUBLE_DEFAULT });

	const group = input.closest(".input-money-group");
	const hidden = group ? findElement<HTMLInputElement>("input.input-money[type='hidden']", group, true) : null;
	if (hidden) updateReactInput(hidden, amount);
}

function getVaultCapacity(deposit: HTMLInputElement) {
	return convertToNumber(deposit.dataset.max);
}

function getVaultBalance(withdraw: HTMLInputElement) {
	return convertToNumber(withdraw.dataset.money);
}

export default class UrlFillFeature extends Feature {
	constructor() {
		super("URL Fill", "global");
	}

	override isEnabled(): boolean {
		return settings.pages.global.urlFill;
	}

	override async execute() {
		handleFilledUrl();
	}

	override storageKeys(): string[] {
		return ["settings.pages.global.urlFill"];
	}
}
