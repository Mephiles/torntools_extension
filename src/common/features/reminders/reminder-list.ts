import { hasCompanyAPIAccess } from "@common/utilities/connections/api";
import { ITEM_RESOLVER } from "@common/utilities/context";
import { api, companydata, settings, userdata } from "@common/utilities/storage/database";
import { hasFinishedEducation, LINKS } from "@common/utilities/torn";

export interface Reminder {
	name: string;
	group?: string;
	url?: string;
	enabled: () => boolean;
	ignored?: () => boolean;
	finished: () => boolean;
	title?: () => string | null;
}

export const REMINDERS: Reminder[] = [
	{
		name: "Energy Refill",
		group: "refills",
		url: LINKS.points,
		enabled: () => settings.apiUsage.user.refills && settings.scripts.reminders.types.energyRefill,
		finished: () => userdata.refills.energy,
	},
	{
		name: "Nerve Refill",
		group: "refills",
		url: LINKS.points,
		enabled: () => settings.apiUsage.user.refills && settings.scripts.reminders.types.nerveRefill,
		finished: () => userdata.refills.nerve,
	},
	{
		name: "Casino Refill",
		group: "refills",
		url: LINKS.points,
		enabled: () => settings.apiUsage.user.refills && settings.scripts.reminders.types.casinoRefill,
		finished: () => userdata.refills.token,
	},
	{
		name: "Medical Cooldown",
		group: "cooldowns",
		url: LINKS.items_medical,
		enabled: () => settings.apiUsage.user.cooldowns && settings.scripts.reminders.types.medicalCooldown,
		finished: () => !!userdata.cooldowns.medical,
	},
	{
		name: "Booster Cooldown",
		group: "cooldowns",
		url: LINKS.items_booster,
		enabled: () => settings.apiUsage.user.cooldowns && settings.scripts.reminders.types.boosterCooldown,
		finished: () => !!userdata.cooldowns.booster,
	},
	{
		name: "Drug Cooldown",
		group: "cooldowns",
		url: LINKS.items_drug,
		enabled: () => settings.apiUsage.user.cooldowns && settings.scripts.reminders.types.drugCooldown,
		finished: () => !!userdata.cooldowns.drug,
	},
	{
		name: "Bank Investment",
		url: LINKS.bank,
		enabled: () => settings.apiUsage.user.money && settings.scripts.reminders.types.bankInvestment,
		finished: () => !!userdata.money.city_bank && userdata.money.city_bank.until * 1000 > Date.now(),
	},
	{
		name: "Virus Coding",
		url: LINKS.pc,
		enabled: () => settings.apiUsage.user.virus && settings.scripts.reminders.types.virusCoding,
		finished: () => !!userdata.virus && userdata.virus.until * 1000 > Date.now(),
	},
	{
		name: "Mission Reward",
		group: "missions",
		url: LINKS.missions,
		enabled: () => settings.apiUsage.user.missions && settings.scripts.reminders.types.missionReward,
		finished: () => userdata.missions.rewards.every((reward) => reward.expires_at * 1000 >= Date.now()),
	},
	{
		name: "OC",
		group: "oc",
		url: LINKS.organizedCrimes,
		enabled: () => !!userdata.faction && settings.scripts.reminders.types.oc && userdata.faction.position !== "Recruit",
		finished: () => userdata.organizedCrime !== null && "id" in userdata.organizedCrime,
	},
	{
		name: "OC: Item",
		group: "oc",
		url: LINKS.organizedCrimes,
		enabled: () => !!userdata.faction && settings.scripts.reminders.types.ocItem,
		finished: () => {
			// Mark as finished if not in an OC, we have a different reminder for that.
			if (!userdata.organizedCrime || !("id" in userdata.organizedCrime)) return true;

			const slot = userdata.organizedCrime.slots.find((slot) => slot.user?.id === api.torn.owner);
			if (!slot) return true;

			// Mark as finished if there is no item requirement, or when the item is available.
			return !slot.item_requirement || slot.item_requirement.is_available;
		},
		title: () => {
			if (!userdata.organizedCrime || !("id" in userdata.organizedCrime)) return null;

			const slot = userdata.organizedCrime.slots.find((slot) => slot.user?.id === api.torn.owner);
			if (!slot?.item_requirement) return null;

			const { id, is_reusable } = slot.item_requirement;

			const name = ITEM_RESOLVER.loadItem(id)?.name;
			if (!name) return null;

			return `${is_reusable ? "Requires" : "Uses"}: ${name}`;
		},
	},
	{
		name: "Race",
		url: LINKS.raceway,
		enabled: () => settings.apiUsage.user.icons && settings.scripts.reminders.types.race,
		ignored: () =>
			settings.apiUsage.user.travel &&
			(userdata.travel.arrival_at === null || userdata.travel.destination !== "Torn" || userdata.travel.arrival_at * 1000 > Date.now()),
		finished: () => userdata.icons.find((icon) => icon.title === "Racing")?.id === 17,
	},
	{
		name: "Education",
		url: LINKS.education,
		enabled: () => settings.apiUsage.user.education && settings.scripts.reminders.types.education,
		finished: () => !!userdata.education.current || hasFinishedEducation(),
	},
	{
		name: "Company Trains",
		url: LINKS.companies,
		group: "company",
		enabled: () => hasCompanyAPIAccess() && settings.scripts.reminders.types.trainsAvailable !== null,
		finished: () => {
			if (companydata?.access !== "director" || settings.scripts.reminders.types.trainsAvailable === null) return true;

			return settings.scripts.reminders.types.trainsAvailable > companydata.profile.trains;
		},
	},
	{
		name: "Company Funds Low",
		url: LINKS.companyFunds,
		group: "company",
		enabled: () => hasCompanyAPIAccess() && settings.scripts.reminders.types.companyFundsMin !== null,
		finished: () => {
			if (companydata?.access !== "director" || settings.scripts.reminders.types.companyFundsMin === null) return true;

			return companydata.profile.funds >= settings.scripts.reminders.types.companyFundsMin;
		},
	},
	{
		name: "Company Funds High",
		url: LINKS.companyFunds,
		group: "company",
		enabled: () => hasCompanyAPIAccess() && settings.scripts.reminders.types.companyFundsMax !== null,
		finished: () => {
			if (companydata?.access !== "director" || settings.scripts.reminders.types.companyFundsMax === null) return true;

			return companydata.profile.funds <= settings.scripts.reminders.types.companyFundsMax;
		},
	},
	{
		name: "Company Stock Low",
		url: LINKS.companyStock,
		group: "company",
		enabled: () => hasCompanyAPIAccess() && settings.scripts.reminders.types.companyStockMin !== null,
		finished: () => {
			if (companydata?.access !== "director" || settings.scripts.reminders.types.companyStockMin === null) return true;

			const inStock = companydata.stock.reduce((acc, item) => acc + Math.max(item.in_stock, 0), 0);
			const orderedStock = companydata.stock.reduce((acc, item) => acc + item.on_order, 0);

			return inStock + orderedStock >= settings.scripts.reminders.types.companyStockMin;
		},
	},
];
