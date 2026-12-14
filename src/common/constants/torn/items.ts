import type { TornInventoryItemType } from "tornapi-typescript";

export const BOOK_DESCRIPTIONS: Record<number, string> = {
	744: "Incr. Str by 5% up to 10m upon completion.",
	745: "Incr. Spd by 5% up to 10m upon completion.",
	746: "Incr. Def by 5% up to 10m upon completion.",
	747: "Incr. Dex by 5% up to 10m upon completion.",
	748: "Incr. all working stats by 5% up to 2.5k each upon completion.",
	749: "Incr. friends, enemies and targets lists by 100 upon completion.",
	750: "Provides a free merit reset upon completion.",
	751: "Removes a large amount of drug addiction upon completion.",
	752: "Provides a passive 25% bonus to all stats (31 days).",
	753: "Provides a passive 100% bonus to Str (31 days).",
	754: "Provides a passive 100% bonus to Def (31 days).",
	755: "Provides a passive 100% bonus to Spd (31 days).",
	756: "Provides a passive 100% bonus to Dex (31 days).",
	757: "Incr. all gym gains by 20% (31 days).",
	758: "Incr. Str gym gains by 30% (31 days).",
	759: "Incr. Def gym gains by 30% (31 days).",
	760: "Incr. Spd gym gains by 30% (31 days).",
	761: "Incr. Dex gym gains by 30% (31 days).",
	762: "Incr. crime skill & crime EXP gain by 25% (31 days).",
	763: "Incr. all EXP gain by 25% (31 days).",
	764: "Decr. all hospital times by 50% (31 days).",
	765: "Decr. all jail times by 50% (31 days).",
	766: "Decr. all travel times by 25% (31 days).",
	767: "Incr. travel items by 10 (31 days).",
	768: "Guaranteed stealth for the next 31 days.",
	769: "Large jail bust & escape boost for the next 31 days.",
	770: "Happiness can regen above maximum (31 days)",
	771: "Doubles contract credit & money rewards (31 days).",
	772: "Incr. city item spawns (31 days).",
	773: "Gain no drug addiction 31 days.",
	774: "Provides +20% energy regen (31 days).",
	775: "Doubles nerve regen (31 days).",
	776: "Doubles happiness regen (31 days).",
	777: "Doubles life regen (31 days).",
	778: "Duke will occasionally retaliate against your attackers (31 days).",
	779: "Decr. all consumable cooldowns by 50% (31 days).",
	780: "Decr. all medical cooldowns by 50% (31 days).",
	781: "Doubles alcohol effects (31 days).",
	782: "Doubles energy drink effects (31 days).",
	783: "Doubles candy effects (31 days).",
	784: "Incr. maximum energy to 250 (31 days)",
	785: "Re-use your last used book (31 days).",
	786: "Boost your employee effectiveness (31 days).",
	787: "Guaranteed escape attempt success (31 days)",
};

export const ALLOWED_BLOOD = {
	"o+": [738, 739], // 738
	"o-": [739], // 739
	"a+": [732, 733, 738, 739], // 732
	"a-": [733, 739], // 733
	"b+": [734, 735, 738, 739], // 734
	"b-": [735, 739], // 735
	"ab+": [732, 733, 734, 735, 736, 737, 738, 739], // 736
	"ab-": [733, 735, 737, 739], // 737
};

export type BloodType = keyof typeof ALLOWED_BLOOD;

export interface DrugDetail {
	addiction: number;
	pros: string[];
	cons?: string[];
	cooldown: string;
	overdose?: {
		bars: string[];
		hosp_time?: string;
		stats?: string;
		extra?: string;
	};
}

export const DRUG_INFORMATION: { [id: number]: DrugDetail } = {
	// Cannabis
	196: {
		addiction: 1,
		pros: ["+8-12 Nerve"],
		cons: ["-20% Strength", "-25% Defense", "-35% Speed"],
		cooldown: "60-90 minutes",
		overdose: {
			bars: ["-100% Energy & Nerve"],
			hosp_time: "5 hours",
			extra: "'Spaced Out' honor bar",
		},
	},
	// Ecstasy
	197: {
		addiction: 20,
		pros: ["Doubles Happy"],
		cooldown: "3-4 hours",
		overdose: {
			bars: ["-100% Energy & Happy"],
		},
	},
	// Ketamine
	198: {
		addiction: 8,
		pros: ["+50% Defense"],
		cons: ["-20% Strength & Speed"],
		cooldown: "45-60 minutes",
		overdose: {
			bars: ["-100% Energy, Nerve & Happy"],
			stats: "-20% Strength & Speed",
			hosp_time: "16-17 hours",
			extra: "24-27 hours of cooldown",
		},
	},
	// LSD
	199: {
		addiction: 20,
		pros: ["+30% Strength", "+50% Defense", "+50 Energy", "+200-500 Happy", "+5 Nerve"],
		cons: ["-30% Speed & Dexterity"],
		cooldown: "6-8 hours",
		overdose: {
			bars: ["-100% Energy, Nerve", "-50% Happy"],
			stats: "-30% Speed & Dexterity",
		},
	},
	// Opium
	200: {
		addiction: 10,
		pros: ["Removes all hospital time (except Radiation Sickness) and replenishes life to 50%", "+30% Defense"],
		cooldown: "2-3 hours",
	},
	// PCP
	201: {
		addiction: 26,
		pros: ["+20% Strength & Dexterity", "+250 Happy"],
		cooldown: "4-7 hours",
		overdose: {
			bars: ["-100% Energy, Nerve & Happy"],
			hosp_time: "27 hours",
			stats: "-10x(player level) Speed (permanent)",
		},
	},
	// Shrooms
	203: {
		addiction: 6,
		pros: ["+500 Happy"],
		cons: ["-20% All Battle Stats", "-25 Energy (caps at 0)"],
		cooldown: "3-4 hours",
		overdose: {
			bars: ["-100% Energy, Nerve & Happy"],
			hosp_time: "1h 40min",
		},
	},
	// Speed
	204: {
		addiction: 14,
		pros: ["+20% Speed", "+50 Happy"],
		cons: ["-20% Dexterity"],
		cooldown: "4-6 hours",
		overdose: {
			bars: ["-100% Energy, Nerve & Happy"],
			stats: "-6x(player level) Strength & Defense (permanent)",
			hosp_time: "7h 30min",
		},
	},
	// Vicodin
	205: {
		addiction: 13,
		pros: ["+25% All Battle Stats", "+75 Happy"],
		cooldown: "4-6 hours",
		overdose: {
			bars: ["-150 Happy"],
		},
	},
	// Xanax
	206: {
		addiction: 35,
		pros: ["+250 Energy", "+75 Happy"],
		cons: ["-35% All Battle Stats"],
		cooldown: "6-8 hours",
		overdose: {
			bars: ["-100% Energy, Nerve & Happy"],
			hosp_time: "3 days 12 hours",
			extra: "24 hours of cooldown and increased addiction.",
		},
	},
	// Love Juice
	870: {
		addiction: 50,
		pros: ["Cost of attacking and reviving reduced by 15 energy.", "+50% Speed", "+25% Dexterity"],
		cons: ["Only works on Valentine's Day"],
		cooldown: "5-8 hours",
	},
};

export interface SetItem {
	name: string;
	id: number;
	category: "Flower" | "Plushie";
}

export const SETS = {
	FLOWERS: [
		{ name: "Dahlia", id: 260, category: "Flower" },
		{ name: "Crocus", id: 263, category: "Flower" },
		{ name: "Orchid", id: 264, category: "Flower" },
		{ name: "Heather", id: 267, category: "Flower" },
		{ name: "Ceibo Flower", id: 271, category: "Flower" },
		{ name: "Edelweiss", id: 272, category: "Flower" },
		{ name: "Peony", id: 276, category: "Flower" },
		{ name: "Cherry Blossom", id: 277, category: "Flower" },
		{ name: "African Violet", id: 282, category: "Flower" },
		{ name: "Tribulus Omanense", id: 385, category: "Flower" },
		{ name: "Banana Orchid", id: 617, category: "Flower" },
	],
	PLUSHIES: [
		{ name: "Sheep Plushie", id: 186, category: "Plushie" },
		{ name: "Teddy Bear Plushie", id: 187, category: "Plushie" },
		{ name: "Kitten Plushie", id: 215, category: "Plushie" },
		{ name: "Jaguar Plushie", id: 258, category: "Plushie" },
		{ name: "Wolverine Plushie", id: 261, category: "Plushie" },
		{ name: "Nessie Plushie", id: 266, category: "Plushie" },
		{ name: "Red Fox Plushie", id: 268, category: "Plushie" },
		{ name: "Monkey Plushie", id: 269, category: "Plushie" },
		{ name: "Chamois Plushie", id: 273, category: "Plushie" },
		{ name: "Panda Plushie", id: 274, category: "Plushie" },
		{ name: "Lion Plushie", id: 281, category: "Plushie" },
		{ name: "Camel Plushie", id: 384, category: "Plushie" },
		{ name: "Stingray Plushie", id: 618, category: "Plushie" },
	],
} as const satisfies Record<string, SetItem[]>;

export const ITEM_TYPES: TornInventoryItemType[] = [
	"Alcohol",
	"Artifact",
	"Book",
	"Booster",
	"Candy",
	"Car",
	"Clothing",
	"Collectible",
	"Defensive",
	"Drug",
	"Energy Drink",
	"Enhancer",
	"Flower",
	"Jewelry",
	"Material",
	"Medical",
	"Melee",
	"Other",
	"Plushie",
	"Primary",
	"Secondary",
	"Special",
	"Supply Pack",
	"Temporary",
	"Tool",
];

export const WEAPON_BONUSES = [
	"Achilles",
	"Assassinate",
	"Backstab",
	"Berserk",
	"Bleed",
	"Blindside",
	"Bloodlust",
	"Comeback",
	"Conserve",
	"Cripple",
	"Crusher",
	"Cupid",
	"Deadeye",
	"Deadly",
	"Disarm",
	"Double Tap",
	"Double-edged",
	"Empower",
	"Eviscerate",
	"Execute",
	"Expose",
	"Finale",
	"Focus",
	"Frenzy",
	"Fury",
	"Grace",
	"Home Run",
	"Irradiate",
	"Motivation",
	"Paralyze",
	"Parry",
	"Penetrate",
	"Plunder",
	"Powerful",
	"Proficience",
	"Puncture",
	"Quicken",
	"Rage",
	"Revitalize",
	"Roshambo",
	"Slow",
	"Smurf",
	"Specialist",
	"Stricken",
	"Stun",
	"Suppress",
	"Sure Shot",
	"Throttle",
	"Warlord",
	"Weaken",
	"Wind-up",
	"Wither",
] as const;

export const ARMOR_SETS = ["Assault", "Riot", "Dune", "Delta", "Marauder", "EOD", "Sentinel", "Vanguard"] as const;
