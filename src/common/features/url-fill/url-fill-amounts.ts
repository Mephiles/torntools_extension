const AMOUNT_UNITS: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9 };

export type ParsedAmount = { type: "amount"; value: number } | { type: "all" };

export interface LimitedDeposit {
	amount: number;
	wanted: number;
	room: number;
}

/**
 * Parses an amount like `90000000`, `90,000,000`, `$90000000`, `900m`, `1.5b`, `all` or `max`.
 */
export function parseAmount(input: string | null | undefined): ParsedAmount | null {
	if (!input) return null;

	const normalised = input
		.trim()
		.toLowerCase()
		.replaceAll(/[$,_\s]/g, "");
	if (normalised === "all" || normalised === "max") return { type: "all" };

	const match = normalised.match(/^(\d+(?:\.\d+)?)([kmb])?$/);
	if (!match) return null;

	const multiplier = match[2] ? AMOUNT_UNITS[match[2]] : 1;
	const value = Math.floor(parseFloat(match[1]) * multiplier);

	return value > 0 ? { type: "amount", value } : null;
}

export function limitDeposit(requested: ParsedAmount, cash: number, vaultBalance: number, capacity: number): LimitedDeposit {
	const room = Math.max(0, capacity - (Number.isFinite(vaultBalance) ? vaultBalance : 0));
	const available = Math.min(Number.isFinite(cash) ? cash : room, room);

	const wanted = requested.type === "all" ? available : requested.value;

	return { amount: Math.floor(Math.min(wanted, available)), wanted, room };
}

export function limitWithdraw(requested: ParsedAmount, vaultBalance: number) {
	const wanted = requested.type === "all" ? vaultBalance : requested.value;

	return { amount: Math.floor(Math.min(wanted, vaultBalance)), wanted };
}
