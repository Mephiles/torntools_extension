import { describe, expect, it } from "bun:test";
import { EventFilterCategory, EVENT_FILTER_CATEGORIES, getEventCategory, isEventFiltered } from "./notification-events.ts";
import type { EventFilterSettings } from "./notification-events.ts";

function filters(...categories: EventFilterCategory[]): EventFilterSettings {
	return Object.fromEntries(categories.map((category) => [category, true]));
}

const ALL_FILTERS: EventFilterSettings = filters(...EVENT_FILTER_CATEGORIES.map(({ key }) => key));

describe("getEventCategory", () => {
	it("classifies each filter category on stripped HTML", () => {
		expect(
			getEventCategory(
				'You have been selected by <a href="profiles.php?XID=0">Someone</a> to participate in an organized crime. You, along with 3 others will make up the team to <a href="organisedcrimes.php">assassinate someone</a> in 192 hours.',
			),
		).toBe(EventFilterCategory.OrganizedCrimes);
		expect(
			getEventCategory(
				'The Gone Fission scenario you participated in has been initiated [<a href="factions.php?step=your&amp;type=1#/tab=crimes&amp;crimeId=0">view</a>]',
			),
		).toBe(EventFilterCategory.OrganizedCrimes);
		expect(
			getEventCategory(
				'The Ace in the Hole scenario you are participating in has failed to initiate because you are currently Hospitalized [<a href="factions.php?step=your&amp;type=1#/tab=crimes&amp;crimeId=0">view</a>]',
			),
		).toBe(EventFilterCategory.OrganizedCrimes);
		expect(
			getEventCategory(
				'<a href="profiles.php?XID=0">Someone</a>, the director of <a href="joblist.php#/p=corpinfo&amp;ID=0">Some Company</a>, has trained you from the company. You gained 50 MAN and 25 END.',
			),
		).toBe(EventFilterCategory.Trains);
		expect(
			getEventCategory(
				'You finished <b>6th</b> in the Docks race. Your best lap was 02:42.05. [<a href="page.php?sid=racing&amp;tab=log&amp;raceID=0">View</a>]',
			),
		).toBe(EventFilterCategory.Racing);
		expect(
			getEventCategory(
				'You have crashed your Volt GT on the Docks race! The upgrades Ultra-Lightweight Alloys and Polyurethane Bushings Rear were lost. [<a href="page.php?sid=racing&amp;tab=log&amp;raceID=0">View</a>]',
			),
		).toBe(EventFilterCategory.Racing);
		expect(getEventCategory('<a href="profiles.php?XID=0">Someone</a> bought 1 x Business Class Ticket from your bazaar for $999,999.')).toBe(
			EventFilterCategory.Bazaar,
		);
		expect(
			getEventCategory('You sold 1x Psycho Clown Mask on the Item Market to <a href="profiles.php?XID=0">Someone</a> for $99,999 after $1,000 in fees.'),
		).toBe(EventFilterCategory.MarketSales);
		expect(getEventCategory('<a href="profiles.php?XID=0">Someone</a> bought 5,000 of your points that were on the market for $200,000,000.')).toBe(
			EventFilterCategory.PointSales,
		);
		expect(getEventCategory('<a href="profiles.php?XID=0">Someone</a> attacked you [<a href="page.php?sid=attackLog&amp;ID=abcdef012345">view</a>]')).toBe(
			EventFilterCategory.Attacks,
		);
		expect(
			getEventCategory(
				'<a href="profiles.php?XID=0">Someone</a> attacked and hospitalized you [<a href="page.php?sid=attackLog&amp;ID=abcdef012345">view</a>]',
			),
		).toBe(EventFilterCategory.Attacks);
		expect(getEventCategory('<a href="profiles.php?XID=0">Someone</a> successfully revived you.')).toBe(EventFilterCategory.Revives);
		expect(getEventCategory('<a href="profiles.php?XID=0">Someone</a> failed to revive you.')).toBe(EventFilterCategory.Revives);
		expect(
			getEventCategory(
				'<a href="profiles.php?XID=0">Someone</a> hospitalized <a href="profiles.php?XID=0">Someone</a> and earned your $100,000 bounty reward.',
			),
		).toBe(EventFilterCategory.BountyClaims);
		expect(
			getEventCategory(
				'You have successfully referred <a href="profiles.php?XID=0">Someone</a>. Once they have validated, they will be added to your <a href="bringafriend.php">referral list</a> and you will start earning rewards from them as they level up.',
			),
		).toBe(EventFilterCategory.Referrals);
		expect(
			getEventCategory(
				'<a href="profiles.php?XID=0">Someone</a> has reached level 10. Because you referred him to Torn, you have received 250 points, 31 days of donator status, a Lawyer\'s Business Card, and a Tin of Treats.',
			),
		).toBe(EventFilterCategory.Referrals);
		expect(
			getEventCategory(
				'<a href="profiles.php?XID=0">Someone</a> has applied to join your faction [<a href="/factions.php?step=your#/tab=controls&amp;option=application">view</a>]',
			),
		).toBe(EventFilterCategory.FactionApplications);
		expect(
			getEventCategory(
				'<a href="profiles.php?XID=0">Someone</a> has begun renting the Private Island (4,225 happiness) from you for $100,000,000 for 100 days.',
			),
		).toBe(EventFilterCategory.Rental);
		expect(
			getEventCategory(
				'<a href="profiles.php?XID=0">Someone</a> has accepted the 99 day extension offer on your Private Island and paid you $99,000,000.',
			),
		).toBe(EventFilterCategory.Rental);
		expect(getEventCategory('<a href="profiles.php?XID=0">Someone</a> has finished renting your Private Island.')).toBe(EventFilterCategory.Rental);
	});

	it("classifies trades on their own", () => {
		expect(
			getEventCategory(
				'<a href="profiles.php?XID=0">Someone</a> has initiated a trade titled "TT test". <a href="trade.php#step=view&amp;ID=0">Please click here to continue.</a>',
			),
		).toBe(EventFilterCategory.Trades);
		expect(getEventCategory('<a href="profiles.php?XID=0">Someone</a> has accepted the trade. The trade is now complete.')).toBe(
			EventFilterCategory.Trades,
		);
		expect(
			getEventCategory(
				'<a href="profiles.php?XID=0">Someone</a> has accepted the trade titled "test". You must now accept to finalize it. <a href="trade.php#step=view&amp;ID=0">Please click here to continue.</a>',
			),
		).toBe(EventFilterCategory.Trades);
		expect(getEventCategory('The trade with <a href="profiles.php?XID=0">Someone</a> has expired')).toBe(EventFilterCategory.Trades);
		expect(getEventCategory('<a href="profiles.php?XID=0">Someone</a> has canceled the trade.')).toBe(EventFilterCategory.Trades);
		expect(
			getEventCategory('<a href="profiles.php?XID=0">Someone</a> commented on your <a href="/trade.php#step=view&amp;ID=0">pending trade</a>: "test"'),
		).toBe(EventFilterCategory.Trades);
	});

	it("classifies received items but not money", () => {
		expect(getEventCategory('You were sent a Lock Picking Kit from <a href="profiles.php?XID=4">Duke</a></p>')).toBe(EventFilterCategory.ItemsReceived);
		expect(getEventCategory('You were sent a Christmas Present from <a href="/profiles.php?XID=0">Someone</a> with the message: Test</p>')).toBe(
			EventFilterCategory.ItemsReceived,
		);
		expect(getEventCategory('You were sent $100,000,000 from <a href="profiles.php?XID=0">Someone</a>.')).toBeNull();
		expect(getEventCategory('You were sent $100,000,000 from <a href="profiles.php?XID=0">Someone</a> with the message: Payment Message</p>')).toBeNull();
	});

	it("returns no category for unknown events", () => {
		expect(getEventCategory("You found a Six-Pack of Energy Drink and a Denim Cache on your doorstep.")).toBeNull();
	});
});

describe("isEventFiltered", () => {
	it("does not filter without any enabled filters", () => {
		expect(isEventFiltered("Someone attacked you.", {})).toBe(false);
	});

	it("filters when the event's category is enabled", () => {
		expect(isEventFiltered("Someone attacked you.", filters(EventFilterCategory.Attacks))).toBe(true);
		expect(isEventFiltered("Someone attacked you.", filters(EventFilterCategory.Trades))).toBe(false);
	});

	it("filters trades through the trades filter only", () => {
		expect(isEventFiltered("Someone has canceled the trade.", filters(EventFilterCategory.Trades))).toBe(true);
		expect(isEventFiltered("Someone has canceled the trade.", filters(EventFilterCategory.OrganizedCrimes))).toBe(false);
	});

	it("never filters events without a category", () => {
		expect(isEventFiltered("You found a Six-Pack of Energy Drink and a Denim Cache on your doorstep.", ALL_FILTERS)).toBe(false);
	});
});
