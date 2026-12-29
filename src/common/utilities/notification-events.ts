import { stripHtml } from "@common/utilities/dom/dom.ts";

export enum EventFilterCategory {
	OrganizedCrimes = "organizedCrimes",
	Trains = "trains",
	Racing = "racing",
	Bazaar = "bazaar",
	Attacks = "attacks",
	Revives = "revives",
	Trades = "trades",
	MarketSales = "marketSales",
	PointSales = "pointSales",
	ItemsReceived = "itemsReceived",
	BountyClaims = "bountyClaims",
	Referrals = "referrals",
	FactionApplications = "factionApplications",
	Rental = "rental",
}

export const EVENT_FILTER_CATEGORIES: readonly { key: EventFilterCategory; label: string }[] = [
	{ key: EventFilterCategory.OrganizedCrimes, label: "Organized crimes" },
	{ key: EventFilterCategory.Trains, label: "Company trains" },
	{ key: EventFilterCategory.Racing, label: "Racing" },
	{ key: EventFilterCategory.Bazaar, label: "Bazaar" },
	{ key: EventFilterCategory.Attacks, label: "Attacks" },
	{ key: EventFilterCategory.Revives, label: "Revives" },
	{ key: EventFilterCategory.Trades, label: "Trades" },
	{ key: EventFilterCategory.MarketSales, label: "Market sales" },
	{ key: EventFilterCategory.PointSales, label: "Point sales" },
	{ key: EventFilterCategory.ItemsReceived, label: "Items received" },
	{ key: EventFilterCategory.BountyClaims, label: "Bounty claims" },
	{ key: EventFilterCategory.Referrals, label: "Player referrals" },
	{ key: EventFilterCategory.FactionApplications, label: "Faction applications" },
	{ key: EventFilterCategory.Rental, label: "Property rental" },
];

export type EventFilterSettings = Partial<Record<EventFilterCategory, boolean>>;

interface CategoryMatcher {
	category: EventFilterCategory;
	matches: (text: string) => boolean;
	beforeMessageCheck?: boolean;
}

const CATEGORY_MATCHERS: readonly CategoryMatcher[] = [
	{
		category: EventFilterCategory.Trades,
		beforeMessageCheck: true,
		matches: (text) =>
			hasAny(text, ["has initiated a trade titled", "has accepted the trade", "has canceled the trade", "commented on your pending trade"]) ||
			hasAll(text, ["The trade with", "has expired"]),
	},
	{
		category: EventFilterCategory.ItemsReceived,
		beforeMessageCheck: true,
		matches: (text) => text.startsWith("You were sent ") && !text.startsWith("You were sent $"),
	},
	{
		category: EventFilterCategory.OrganizedCrimes,
		matches: (text) =>
			hasAny(text, [
				"You have been selected by",
				"You and your team",
				"canceled the ",
				"scenario you participated in has been initiated",
				"scenario you are participating in has failed to initiate",
			]),
	},
	{ category: EventFilterCategory.Trains, matches: (text) => text.includes("the director of") },
	{
		category: EventFilterCategory.Racing,
		matches: (text) => hasAny(text, ["You came", "race.", "Your best lap was", "race and have received ", "You have crashed your"]),
	},
	{ category: EventFilterCategory.Bazaar, matches: (text) => text.includes("from your bazaar for") },
	{
		category: EventFilterCategory.MarketSales,
		matches: (text) => hasAll(text, ["You sold", "on the Item Market to"]),
	},
	{
		category: EventFilterCategory.PointSales,
		matches: (text) => hasAll(text, ["bought", "of your points that were on the market"]),
	},
	{
		category: EventFilterCategory.Attacks,
		matches: (text) => hasAny(text, ["attacked you", "mugged you and stole", "attacked and hospitalized"]),
	},
	{ category: EventFilterCategory.Revives, matches: (text) => text.includes("revive") },
	{ category: EventFilterCategory.BountyClaims, matches: (text) => hasAll(text, ["earned your", "bounty reward"]) },
	{ category: EventFilterCategory.Referrals, matches: (text) => hasAny(text, ["You have successfully referred", "Because you referred"]) },
	{ category: EventFilterCategory.FactionApplications, matches: (text) => text.includes("has applied to join your faction") },
	{
		category: EventFilterCategory.Rental,
		matches: (text) =>
			hasAny(text, ["extension offer on the rental of your", "extension offer on your", "finished renting", "started renting", "has begun renting"]),
	},
];

function hasAny(text: string, terms: string[]): boolean {
	return terms.some((term) => text.includes(term));
}

function hasAll(text: string, terms: string[]): boolean {
	return terms.every((term) => text.includes(term));
}

/**
 * Classifies an event into a single category using TornPDA's ordered checks.
 */
export function getEventCategory(html: string): EventFilterCategory | null {
	const text = stripHtml(html).trim();

	for (const { category, matches, beforeMessageCheck } of CATEGORY_MATCHERS) {
		if (beforeMessageCheck && matches(text)) return category;
	}

	// Avoid personal messages with giveaways triggering other filters.
	if (text.includes("with the message:")) return null;

	for (const { category, matches, beforeMessageCheck } of CATEGORY_MATCHERS) {
		if (!beforeMessageCheck && matches(text)) return category;
	}

	return null;
}

export function isEventFiltered(html: string, filters: EventFilterSettings): boolean {
	const category = getEventCategory(html);

	return category !== null && Boolean(filters[category]);
}
