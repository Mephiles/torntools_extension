import { RUNTIME_INFORMATION } from "@common/utilities/context.ts";
import { DuoCheckboxValue } from "@common/utilities/dom/elements/checkbox-duo/checkbox-duo.ts";
import type { FilterPresetsMap } from "@common/utilities/dom/filter-presets.ts";
import type { LogLevel } from "@common/utilities/logging/logger.ts";
import { EventFilterCategory } from "@common/utilities/notification-events.ts";
import type { DatabaseCache } from "@common/utilities/storage/cache.ts";
import type { StoredMigration } from "@common/utilities/storage/migrations.ts";
import { isEnumValue } from "@common/utilities/storage/validation.ts";
import type { FetchedCompanydataBasic, FetchedCompanydataWithAccess } from "@extension/entrypoints/background/updates/companydata.ts";
import type { FetchedFactiondataBasic, FetchedFactiondataWithAccess } from "@extension/entrypoints/background/updates/factiondata.ts";
import type { FetchedTorndata } from "@extension/entrypoints/background/updates/torndata.ts";
import type { FetchedUserdata } from "@extension/entrypoints/background/updates/userdata.ts";
import type { SavedHighlight } from "@features/chat-highlight/chat-highlight.ts";
import type { ColoredChatOption } from "@features/colored-chat/colored-chat.ts";
import type { SavedCustomLink } from "@features/custom-links/custom-links.ts";
import type { StoredHiddenFeeds } from "@features/only-new-feed/only-new-feed.ts";
import type { QuickItem } from "@features/quick-items/shared/quick-items-common.ts";
import type { StoredResizableChats } from "@features/resizable-chat/resizable-chat.ts";
import { SpecialGym } from "@features/specialist-gyms/models/special-gym.ts";
import type { UserAlias } from "@features/user-alias/alias.ts";
import type { TornItem, TornStock, UserLastActionStatusEnum } from "tornapi-typescript";

type SettingType = "string" | "boolean" | "number" | "object" | "array";

export class DefaultSetting<T = never> {
	readonly type: SettingType;
	readonly defaultValue: T | (() => T) | null;
	readonly validate?: (value: T) => boolean;

	constructor(type: SettingType, defaultValue?: T | (() => T) | null, validate?: (value: T) => boolean) {
		this.type = type;
		this.defaultValue = defaultValue ?? null;
		this.validate = validate;
	}
}

interface InactivityDisplay {
	days: number | null;
	color: string;
}

export const DEFAULT_STORAGE = {
	version: {
		current: new DefaultSetting<string>("string", () => RUNTIME_INFORMATION.getVersion()),
		initial: new DefaultSetting<string>("string", () => RUNTIME_INFORMATION.getVersion()),
		oldVersion: new DefaultSetting<string | null>("string"),
		showNotice: new DefaultSetting("boolean", true),
	},
	api: {
		torn: {
			key: new DefaultSetting<string | null>("string"),
			error: new DefaultSetting<string | null>("string"),
			errorCode: new DefaultSetting<number | null>("number"),
			owner: new DefaultSetting<number | null>("number"),
			statusCode: new DefaultSetting<number | null>("number"),
		},
		tornstats: {
			key: new DefaultSetting<string | null>("string"),
		},
		tornw3b: {
			key: new DefaultSetting<string | null>("string"),
		},
		yata: {
			key: new DefaultSetting<string | null>("string"),
		},
		ffScouter: {
			key: new DefaultSetting<string | null>("string"),
		},
	},
	settings: {
		updateNotice: new DefaultSetting("boolean", true),
		featureDisplay: new DefaultSetting("boolean", true),
		featureDisplayOnlyFailed: new DefaultSetting("boolean", false),
		featureDisplayHideDisabled: new DefaultSetting("boolean", false),
		featureDisplayHideEmpty: new DefaultSetting("boolean", true),
		logLevel: new DefaultSetting<LogLevel>("string", "warn"),
		developer: new DefaultSetting("boolean", false),
		logging: {
			remote: {
				enabled: new DefaultSetting("boolean", false),
				installId: new DefaultSetting<string | null>("string"),
				sessionId: new DefaultSetting<string | null>("string"),
				sessionExpiresAt: new DefaultSetting<number | null>("number"),
			},
		},
		formatting: {
			tct: new DefaultSetting("boolean", false),
			date: new DefaultSetting("string", "eu"),
			time: new DefaultSetting("string", "eu"),
		},
		notifications: {
			sound: new DefaultSetting("string", "default"),
			soundCustom: new DefaultSetting("string", ""),
			tts: new DefaultSetting("boolean", false),
			ttsVoice: new DefaultSetting("string", "default"),
			ttsRate: new DefaultSetting("number", 1),
			link: new DefaultSetting("boolean", true),
			volume: new DefaultSetting("number", 100),
			requireInteraction: new DefaultSetting("boolean", false),
			mutedUntil: new DefaultSetting<number | null>("number"),
			types: {
				global: new DefaultSetting("boolean", () => globalThis.Notification?.permission === "granted"),
				events: new DefaultSetting("boolean", true),
				eventsFilter: {
					[EventFilterCategory.OrganizedCrimes]: new DefaultSetting("boolean", false),
					[EventFilterCategory.Trains]: new DefaultSetting("boolean", false),
					[EventFilterCategory.Racing]: new DefaultSetting("boolean", false),
					[EventFilterCategory.Bazaar]: new DefaultSetting("boolean", false),
					[EventFilterCategory.Attacks]: new DefaultSetting("boolean", false),
					[EventFilterCategory.Revives]: new DefaultSetting("boolean", false),
					[EventFilterCategory.Trades]: new DefaultSetting("boolean", false),
					[EventFilterCategory.MarketSales]: new DefaultSetting("boolean", false),
					[EventFilterCategory.PointSales]: new DefaultSetting("boolean", false),
					[EventFilterCategory.ItemsReceived]: new DefaultSetting("boolean", false),
					[EventFilterCategory.BountyClaims]: new DefaultSetting("boolean", false),
					[EventFilterCategory.Referrals]: new DefaultSetting("boolean", false),
					[EventFilterCategory.FactionApplications]: new DefaultSetting("boolean", false),
					[EventFilterCategory.Rental]: new DefaultSetting("boolean", false),
				},
				messages: new DefaultSetting("boolean", true),
				status: new DefaultSetting("boolean", true),
				traveling: new DefaultSetting("boolean", true),
				cooldowns: new DefaultSetting("boolean", true),
				education: new DefaultSetting("boolean", true),
				newDay: new DefaultSetting("boolean", true),
				energy: new DefaultSetting<(string | number)[]>("array", ["100%"]),
				nerve: new DefaultSetting<(string | number)[]>("array", ["100%"]),
				happy: new DefaultSetting<(string | number)[]>("array", ["100%"]),
				life: new DefaultSetting<(string | number)[]>("array", ["100%"]),
				offline: new DefaultSetting<number[]>("array", []),
				chainTimerEnabled: new DefaultSetting("boolean", true),
				chainBonusEnabled: new DefaultSetting("boolean", true),
				leavingHospitalEnabled: new DefaultSetting("boolean", true),
				landingEnabled: new DefaultSetting("boolean", true),
				cooldownDrugEnabled: new DefaultSetting("boolean", true),
				cooldownBoosterEnabled: new DefaultSetting("boolean", true),
				cooldownMedicalEnabled: new DefaultSetting("boolean", true),
				chainTimer: new DefaultSetting<number[]>("array", []),
				chainBonus: new DefaultSetting<number[]>("array", []),
				chainMinimum: new DefaultSetting("number", 10),
				leavingHospital: new DefaultSetting<number[]>("array", []),
				landing: new DefaultSetting<number[]>("array", []),
				cooldownDrug: new DefaultSetting<number[]>("array", []),
				cooldownBooster: new DefaultSetting<number[]>("array", []),
				cooldownMedical: new DefaultSetting<number[]>("array", []),
				stocks: new DefaultSetting<StoredStockNotifications>("object", {}),
				missionsLimitEnabled: new DefaultSetting("boolean", false),
				missionsLimit: new DefaultSetting("string", ""),
				missionsExpireEnabled: new DefaultSetting("boolean", false),
				missionsExpire: new DefaultSetting<number[]>("array", []),
				npcsGlobal: new DefaultSetting("boolean", true),
				npcs: new DefaultSetting<{ id: number; level: number | ""; minutes: number | "" }[]>("array", []),
				npcPlannedEnabled: new DefaultSetting("boolean", true),
				npcPlanned: new DefaultSetting<number[]>("array", []),
				refillEnergyEnabled: new DefaultSetting("boolean", true),
				refillEnergy: new DefaultSetting("string", ""),
				refillNerveEnabled: new DefaultSetting("boolean", true),
				refillNerve: new DefaultSetting("string", ""),
			},
		},
		apiUsage: {
			comment: new DefaultSetting("string", "TornTools"),
			delayEssential: new DefaultSetting("number", 30),
			delayBasic: new DefaultSetting("number", 120),
			delayPassive: new DefaultSetting("number", 3_600),
			delayStakeouts: new DefaultSetting("number", 30),
			user: {
				bars: new DefaultSetting("boolean", true),
				cooldowns: new DefaultSetting("boolean", true),
				travel: new DefaultSetting("boolean", true),
				newevents: new DefaultSetting("boolean", true),
				newmessages: new DefaultSetting("boolean", true),
				refills: new DefaultSetting("boolean", true),
				stocks: new DefaultSetting("boolean", true),
				education: new DefaultSetting("boolean", true),
				networth: new DefaultSetting("boolean", true),
				inventory: new DefaultSetting("boolean", true),
				jobpoints: new DefaultSetting("boolean", true),
				merits: new DefaultSetting("boolean", true),
				perks: new DefaultSetting("boolean", true),
				icons: new DefaultSetting("boolean", true),
				ammo: new DefaultSetting("boolean", true),
				battlestats: new DefaultSetting("boolean", true),
				crimes: new DefaultSetting("boolean", true),
				workstats: new DefaultSetting("boolean", true),
				skills: new DefaultSetting("boolean", true),
				weaponexp: new DefaultSetting("boolean", true),
				properties: new DefaultSetting("boolean", true),
				calendar: new DefaultSetting("boolean", true),
				organizedcrime: new DefaultSetting("boolean", true),
				missions: new DefaultSetting("boolean", true),
				personalstats: new DefaultSetting("boolean", true),
				attacks: new DefaultSetting("boolean", true),
				money: new DefaultSetting("boolean", true),
				honors: new DefaultSetting("boolean", true),
				medals: new DefaultSetting("boolean", true),
				virus: new DefaultSetting("boolean", true),
				enlistedcars: new DefaultSetting("boolean", true),
			},
		},
		themes: {
			pages: new DefaultSetting<InternalPageTheme>("string", "default"),
			containers: new DefaultSetting("string", "default"),
		},
		hideIcons: new DefaultSetting<string[]>("array", []),
		hideCasinoGames: new DefaultSetting<string[]>("array", []),
		hideStocks: new DefaultSetting<string[]>("array", []),
		alliedFactions: new DefaultSetting<(string | number)[]>("array", []),
		customLinks: new DefaultSetting<SavedCustomLink[]>("array", []),
		employeeInactivityWarning: new DefaultSetting<InactivityDisplay[]>("array", []),
		factionInactivityWarning: new DefaultSetting<InactivityDisplay[]>("array", []),
		userAlias: new DefaultSetting<UserAlias[]>("array", []),
		csvDelimiter: new DefaultSetting("string", ";"),
		pages: {
			global: {
				alignLeft: new DefaultSetting("boolean", false),
				hideLevelUpgrade: new DefaultSetting("boolean", false),
				hideQuitButtons: new DefaultSetting("boolean", false),
				hideTutorials: new DefaultSetting("boolean", false),
				keepAttackHistory: new DefaultSetting("boolean", true),
				miniProfileLastAction: new DefaultSetting("boolean", true),
				reviveProvider: new DefaultSetting("string", ""),
				pageTitles: new DefaultSetting("boolean", true),
				stackingMode: new DefaultSetting("boolean", false),
				noOutsideLinkAlert: new DefaultSetting("boolean", false),
				urlFill: new DefaultSetting("boolean", true),
			},
			profile: {
				avgpersonalstats: new DefaultSetting("boolean", false),
				statusIndicator: new DefaultSetting("boolean", true),
				idBesideProfileName: new DefaultSetting("boolean", true),
				notes: new DefaultSetting("boolean", true),
				showAllyWarning: new DefaultSetting("boolean", true),
				ageToWords: new DefaultSetting("boolean", true),
				disableAllyAttacks: new DefaultSetting("boolean", true),
				preventJoinAttacks: new DefaultSetting("boolean", true),
				preventJoinAttacksSkipNpcs: new DefaultSetting("boolean", true),
				preventJoinAttacksSkipRankedWar: new DefaultSetting("boolean", true),
				preventJoinAttacksSkipTerritoryWars: new DefaultSetting("boolean", true),
				preventJoinAttacksSkipRaids: new DefaultSetting("boolean", true),
				box: new DefaultSetting("boolean", true),
				boxStats: new DefaultSetting("boolean", true),
				boxSpy: new DefaultSetting("boolean", true),
				boxStakeout: new DefaultSetting("boolean", true),
				boxAttackHistory: new DefaultSetting("boolean", true),
				boxFetch: new DefaultSetting("boolean", true),
			},
			chat: {
				fontSize: new DefaultSetting("number", 12),
				searchChat: new DefaultSetting("boolean", true),
				completeUsernames: new DefaultSetting("boolean", true),
				highlights: new DefaultSetting<SavedHighlight[]>("array", [{ name: "$player", color: "#7ca900" }]),
				titleHighlights: new DefaultSetting<ColoredChatOption[]>("array", []),
				tradeTimer: new DefaultSetting("boolean", true),
				resizable: new DefaultSetting("boolean", true),
				hideChatButton: new DefaultSetting("boolean", true),
				hideChat: new DefaultSetting("boolean", false),
			},
			sidebar: {
				notes: new DefaultSetting("boolean", true),
				highlightEnergy: new DefaultSetting("boolean", true),
				highlightNerve: new DefaultSetting("boolean", false),
				ocTimer: new DefaultSetting("boolean", true),
				oc2Timer: new DefaultSetting("boolean", true),
				oc2TimerPosition: new DefaultSetting("boolean", false),
				oc2TimerLevel: new DefaultSetting("boolean", true),
				factionOCTimer: new DefaultSetting("boolean", false),
				collapseAreas: new DefaultSetting("boolean", true),
				settingsLink: new DefaultSetting("boolean", true),
				hideGymHighlight: new DefaultSetting("boolean", false),
				hideNewspaperHighlight: new DefaultSetting("boolean", false),
				upkeepPropHighlight: new DefaultSetting("number", 0),
				barLinks: new DefaultSetting("boolean", true),
				pointsValue: new DefaultSetting("boolean", true),
				npcLootTimes: new DefaultSetting("boolean", true),
				npcLootTimesService: new DefaultSetting("string", "tornstats"),
				cooldownEndTimes: new DefaultSetting("boolean", true),
				companyAddictionLevel: new DefaultSetting("boolean", true),
				showJobPointsToolTip: new DefaultSetting("boolean", true),
				rwTimer: new DefaultSetting("boolean", true),
				virusTimer: new DefaultSetting("boolean", false),
			},
			popup: {
				dashboard: new DefaultSetting("boolean", true),
				marketSearch: new DefaultSetting("boolean", true),
				bazaarUsingExternal: new DefaultSetting("boolean", true),
				calculator: new DefaultSetting("boolean", true),
				stocksOverview: new DefaultSetting("boolean", true),
				notifications: new DefaultSetting("boolean", true),
				defaultTab: new DefaultSetting("string", "dashboard"),
				showStakeouts: new DefaultSetting("boolean", true),
				showIcons: new DefaultSetting("boolean", true),
				fullBarTime: new DefaultSetting("boolean", false),
			},
			icon: {
				global: new DefaultSetting("boolean", true),
				energy: new DefaultSetting("boolean", true),
				nerve: new DefaultSetting("boolean", true),
				happy: new DefaultSetting("boolean", true),
				life: new DefaultSetting("boolean", true),
				chain: new DefaultSetting("boolean", true),
				travel: new DefaultSetting("boolean", true),
			},
			education: {
				greyOut: new DefaultSetting("boolean", true),
				finishTime: new DefaultSetting("boolean", true),
			},
			jail: {
				filter: new DefaultSetting("boolean", true),
			},
			bank: {
				investmentInfo: new DefaultSetting("boolean", true),
				investmentDueTime: new DefaultSetting("boolean", true),
			},
			home: {
				networthDetails: new DefaultSetting("boolean", true),
				effectiveStats: new DefaultSetting("boolean", true),
			},
			items: {
				quickItems: new DefaultSetting("boolean", true),
				highlightQuickItemBloodBags: new DefaultSetting("boolean", true),
				values: new DefaultSetting("boolean", true),
				drugDetails: new DefaultSetting("boolean", true),
				marketLinks: new DefaultSetting("boolean", false),
				highlightBloodBags: new DefaultSetting("string", "none"),
				missingFlowers: new DefaultSetting("boolean", false),
				missingPlushies: new DefaultSetting("boolean", false),
				missingBooks: new DefaultSetting("boolean", false),
				bookEffects: new DefaultSetting("boolean", true),
				canGains: new DefaultSetting("boolean", true),
				nerveGains: new DefaultSetting("boolean", true),
				candyHappyGains: new DefaultSetting("boolean", true),
				energyWarning: new DefaultSetting("boolean", true),
				medicalLife: new DefaultSetting("boolean", true),
				openedSupplyPackValue: new DefaultSetting("boolean", true),
				hideTooManyItemsWarning: new DefaultSetting("boolean", false),
				categoryValueCalculator: new DefaultSetting("boolean", false),
			},
			crimes: {
				quickCrimes: new DefaultSetting("boolean", true),
			},
			companies: {
				idBesideCompanyName: new DefaultSetting("boolean", false),
				specials: new DefaultSetting("boolean", true),
				autoStockFill: new DefaultSetting("boolean", true),
				employeeEffectiveness: new DefaultSetting("number", 18),
			},
			travel: {
				computer: new DefaultSetting("boolean", true),
				table: new DefaultSetting("boolean", true),
				cleanFlight: new DefaultSetting("boolean", false),
				tabTitleTimer: new DefaultSetting("boolean", false),
				travelProfits: new DefaultSetting("boolean", true),
				fillMax: new DefaultSetting("boolean", true),
				peopleFilter: new DefaultSetting("boolean", true),
				landingTime: new DefaultSetting("boolean", true),
				flyingTime: new DefaultSetting("boolean", true),
				itemFilter: new DefaultSetting("boolean", true),
				energyWarning: new DefaultSetting("boolean", true),
				cooldownWarnings: new DefaultSetting("boolean", true),
				autoTravelTableCountry: new DefaultSetting("boolean", false),
				autoFillMax: new DefaultSetting("boolean", true),
				efficientRehab: new DefaultSetting("boolean", true),
				efficientRehabSelect: new DefaultSetting("boolean", false),
				hideInventoryButton: new DefaultSetting("boolean", true),
				fastHunting: new DefaultSetting("boolean", true),
			},
			stocks: {
				filter: new DefaultSetting("boolean", true),
				acronyms: new DefaultSetting("boolean", true),
				valueAndProfit: new DefaultSetting("boolean", true),
				moneyInput: new DefaultSetting("boolean", true),
				costToNext: new DefaultSetting("boolean", true),
			},
			competitions: {
				easterEggs: new DefaultSetting("boolean", false),
				easterEggsAlert: new DefaultSetting("boolean", true),
			},
			events: {
				worth: new DefaultSetting("boolean", true),
			},
			hospital: {
				filter: new DefaultSetting("boolean", true),
			},
			auction: {
				filter: new DefaultSetting("boolean", true),
				movePagination: new DefaultSetting("boolean", false),
			},
			api: {
				autoFillKey: new DefaultSetting("boolean", true),
				autoDemo: new DefaultSetting("boolean", false),
				autoPretty: new DefaultSetting("boolean", true),
			},
			forums: {
				menu: new DefaultSetting("boolean", true),
				hidePosts: new DefaultSetting<Record<number, boolean>>("object", {}),
				hideThreads: new DefaultSetting<Record<number, boolean>>("object", {}),
				highlightPosts: new DefaultSetting<Record<number, boolean>>("object", {}),
				highlightThreads: new DefaultSetting<Record<number, boolean>>("object", {}),
				ignoredThreads: new DefaultSetting<Record<number, boolean>>("object", {}),
				debugInfoBtn: new DefaultSetting("boolean", true),
				onlyNewFeedButton: new DefaultSetting("boolean", true),
			},
			bazaar: {
				itemsCost: new DefaultSetting("boolean", true),
				worth: new DefaultSetting("boolean", true),
				fillMax: new DefaultSetting("boolean", true),
				maxBuyIgnoreCash: new DefaultSetting("boolean", false),
				highlightSubVendorItems: new DefaultSetting("boolean", false),
				hideBanner: new DefaultSetting("boolean", false),
			},
			trade: {
				itemValues: new DefaultSetting("boolean", true),
				openChat: new DefaultSetting("boolean", true),
			},
			displayCase: {
				worth: new DefaultSetting("boolean", true),
			},
			shops: {
				fillMax: new DefaultSetting("boolean", true),
				maxBuyIgnoreCash: new DefaultSetting("boolean", false),
				profit: new DefaultSetting("boolean", true),
				filters: new DefaultSetting("boolean", true),
				values: new DefaultSetting("boolean", true),
			},
			casino: {
				pokerProfileLinks: new DefaultSetting("boolean", true),
				netTotal: new DefaultSetting("boolean", true),
				blackjack: new DefaultSetting("boolean", true),
				highlow: new DefaultSetting("boolean", false),
				highlowMovement: new DefaultSetting("boolean", true),
			},
			racing: {
				winPercentage: new DefaultSetting("boolean", true),
				upgrades: new DefaultSetting("boolean", true),
				filter: new DefaultSetting("boolean", true),
				carSelector: new DefaultSetting("boolean", true),
				trackCars: new DefaultSetting<Record<number, number>>("object", {}),
			},
			faction: {
				idBesideFactionName: new DefaultSetting("boolean", false),
				csvRaidReport: new DefaultSetting("boolean", true),
				csvRankedWarReport: new DefaultSetting("boolean", true),
				csvWarReport: new DefaultSetting("boolean", true),
				csvChainReport: new DefaultSetting("boolean", true),
				csvChallengeContributions: new DefaultSetting("boolean", true),
				openOc: new DefaultSetting("boolean", true),
				highlightOwn: new DefaultSetting("boolean", true),
				availablePlayers: new DefaultSetting("boolean", true),
				recommendedNnb: new DefaultSetting("boolean", true),
				ocNnb: new DefaultSetting("boolean", true),
				ocTimes: new DefaultSetting("boolean", true),
				ocLastAction: new DefaultSetting("boolean", true),
				clickableBalances: new DefaultSetting("boolean", true),
				balanceWarning: new DefaultSetting("boolean", true),
				showFullInfobox: new DefaultSetting("boolean", true),
				foldableInfobox: new DefaultSetting("boolean", true),
				numberMembers: new DefaultSetting("boolean", true),
				highlightOwnRow: new DefaultSetting("boolean", false),
				warFinishTimes: new DefaultSetting("boolean", false),
				memberFilter: new DefaultSetting("boolean", true),
				memberFilterRevivable: new DefaultSetting("boolean", false),
				armoryFilter: new DefaultSetting("boolean", true),
				armoryWorth: new DefaultSetting("boolean", true),
				upgradeRequiredRespect: new DefaultSetting("boolean", true),
				memberInfo: new DefaultSetting("boolean", false),
				rankedWarFilter: new DefaultSetting("boolean", true),
				quickItems: new DefaultSetting("boolean", true),
				stakeout: new DefaultSetting("boolean", true),
				showFactionSpy: new DefaultSetting("boolean", true),
				oc2Filter: new DefaultSetting("boolean", true),
				warnCrime: new DefaultSetting("boolean", false),
				rankedWarValue: new DefaultSetting("boolean", true),
				totalChallengeContributions: new DefaultSetting("boolean", true),
				warReportHighlight: new DefaultSetting("boolean", true),
				ocWeights: new DefaultSetting("boolean", true),
				submitScenarios: new DefaultSetting("boolean", false),
				warOnlineStatus: new DefaultSetting("boolean", true),
			},
			property: {
				filter: new DefaultSetting("boolean", true),
				value: new DefaultSetting("boolean", true),
				happy: new DefaultSetting("boolean", true),
				leasePriceRecommendation: new DefaultSetting("boolean", true),
			},
			gym: {
				specialist: new DefaultSetting("boolean", true),
				specialistDisableTrain: new DefaultSetting("boolean", false),
				disableStats: new DefaultSetting("boolean", true),
				graph: new DefaultSetting("boolean", true),
				steadfast: new DefaultSetting("boolean", true),
				gainEstimate: new DefaultSetting("boolean", true),
				progress: new DefaultSetting("boolean", true),
				titles: new DefaultSetting("boolean", true),
				switchGym: new DefaultSetting("boolean", false),
			},
			lottery: {
				chance: new DefaultSetting("boolean", true),
			},
			missions: {
				hints: new DefaultSetting("boolean", true),
				rewards: new DefaultSetting("boolean", true),
			},
			attack: {
				bonusInformation: new DefaultSetting("boolean", true),
				timeoutWarning: new DefaultSetting("boolean", true),
				fairAttack: new DefaultSetting("boolean", true),
				weaponExperience: new DefaultSetting("boolean", true),
				hideAttackButtons: new DefaultSetting<string[]>("array", []),
			},
			city: {
				items: new DefaultSetting("boolean", true),
				combineDuplicates: new DefaultSetting("boolean", true),
				groupByPeriod: new DefaultSetting("boolean", false),
				groupByPeriodUnit: new DefaultSetting("string", "day"),
			},
			joblist: {
				specials: new DefaultSetting("boolean", true),
			},
			bounties: {
				filter: new DefaultSetting("boolean", true),
			},
			userlist: {
				filter: new DefaultSetting("boolean", true),
			},
			itemmarket: {
				highlightCheapItems: new DefaultSetting<number | null>("number", null),
				highlightCheapItemsSound: new DefaultSetting("boolean", false),
				leftBar: new DefaultSetting("boolean", false),
				fillMax: new DefaultSetting("boolean", true),
				bazaars: new DefaultSetting("boolean", true),
				bazaarItemHighlight: new DefaultSetting("boolean", true),
				bazaarItemHighlightScroll: new DefaultSetting("boolean", true),
			},
			competition: {
				filter: new DefaultSetting("boolean", true),
			},
			museum: {
				autoFill: new DefaultSetting("boolean", true),
				marketLinks: new DefaultSetting("boolean", true),
			},
			enemies: {
				filter: new DefaultSetting("boolean", true),
				nativeFilter: new DefaultSetting("boolean", false),
			},
			friends: {
				filter: new DefaultSetting("boolean", true),
				nativeFilter: new DefaultSetting("boolean", false),
			},
			targets: {
				filter: new DefaultSetting("boolean", true),
				nativeFilter: new DefaultSetting("boolean", false),
			},
			customLinks: {
				nativeFilter: new DefaultSetting("boolean", false),
			},
			crimes2: {
				value: new DefaultSetting("boolean", true),
				pickpocketingFilter: new DefaultSetting("boolean", true),
				flavourTextControls: new DefaultSetting("boolean", true),
				hideFlavourText: new DefaultSetting("boolean", false),
				searchForCashChanceFilter: new DefaultSetting("boolean", true),
			},
			elimination: {
				filter: new DefaultSetting("boolean", false),
			},
		},
		scripts: {
			noConfirm: {
				itemEquip: new DefaultSetting("boolean", true),
				tradeAccept: new DefaultSetting("boolean", false),
				pointsMarketRemove: new DefaultSetting("boolean", false),
				pointsMarketBuy: new DefaultSetting("boolean", false),
				abroadItemBuy: new DefaultSetting("boolean", true),
				propertiesSell: new DefaultSetting("boolean", false),
				stockDividend: new DefaultSetting("boolean", false),
			},
			achievements: {
				show: new DefaultSetting("boolean", true),
				completed: new DefaultSetting("boolean", false),
			},
			reminders: {
				show: new DefaultSetting("boolean", true),
				finished: new DefaultSetting("boolean", false),
				ignored: new DefaultSetting("boolean", false),
				types: {
					energyRefill: new DefaultSetting("boolean", true),
					nerveRefill: new DefaultSetting("boolean", true),
					casinoRefill: new DefaultSetting("boolean", false),
					medicalCooldown: new DefaultSetting("boolean", true),
					boosterCooldown: new DefaultSetting("boolean", true),
					drugCooldown: new DefaultSetting("boolean", true),
					bankInvestment: new DefaultSetting("boolean", true),
					virusCoding: new DefaultSetting("boolean", true),
					missionReward: new DefaultSetting("boolean", true),
					oc: new DefaultSetting("boolean", true),
					ocItem: new DefaultSetting("boolean", true),
					race: new DefaultSetting("boolean", true),
					education: new DefaultSetting("boolean", true),
					trainsAvailable: new DefaultSetting<number | null>("number", 20),
					companyFundsMin: new DefaultSetting<number | null>("number", null),
					companyFundsMax: new DefaultSetting<number | null>("number", null),
					companyStockMin: new DefaultSetting<number | null>("number", null),
				},
			},
			lastAction: {
				factionMember: new DefaultSetting("boolean", false),
				companyOwn: new DefaultSetting("boolean", false),
				companyOther: new DefaultSetting("boolean", false),
			},
			statsEstimate: {
				global: new DefaultSetting("boolean", true),
				delay: new DefaultSetting("number", 1500),
				cachedOnly: new DefaultSetting("boolean", true),
				displayNoResult: new DefaultSetting("boolean", false),
				maxLevel: new DefaultSetting("number", 100),
				profiles: new DefaultSetting("boolean", true),
				enemies: new DefaultSetting("boolean", true),
				hof: new DefaultSetting("boolean", true),
				attacks: new DefaultSetting("boolean", true),
				userlist: new DefaultSetting("boolean", true),
				bounties: new DefaultSetting("boolean", true),
				factions: new DefaultSetting("boolean", true),
				wars: new DefaultSetting("boolean", true),
				abroad: new DefaultSetting("boolean", true),
				rankedWars: new DefaultSetting("boolean", true),
				targets: new DefaultSetting("boolean", true),
			},
			ffScouter: {
				miniProfile: new DefaultSetting("boolean", true),
				profile: new DefaultSetting("boolean", true),
				attack: new DefaultSetting("boolean", true),
				factionList: new DefaultSetting("boolean", true),
				gauge: new DefaultSetting("boolean", true),
			},
		},
		external: {
			tornstats: new DefaultSetting("boolean", false),
			yata: new DefaultSetting("boolean", false),
			prometheus: new DefaultSetting("boolean", false),
			lzpt: new DefaultSetting("boolean", false),
			tornw3b: new DefaultSetting("boolean", false),
			tornw3bSendKey: new DefaultSetting("boolean", false),
			ffScouter: new DefaultSetting("boolean", false),
			tornintel: new DefaultSetting("boolean", false),
			tornprobability: new DefaultSetting("boolean", false),
			playgroundTorntools: new DefaultSetting("boolean", false),
		},
		servicePreferences: {
			spies: {
				tornstats: {
					enabled: new DefaultSetting("boolean", true),
					priority: new DefaultSetting("number", 1),
				},
				yata: {
					enabled: new DefaultSetting("boolean", true),
					priority: new DefaultSetting("number", 2),
				},
			},
			factionSpies: {
				tornstats: {
					enabled: new DefaultSetting("boolean", true),
					priority: new DefaultSetting("number", 1),
				},
				yata: {
					enabled: new DefaultSetting("boolean", true),
					priority: new DefaultSetting("number", 2),
				},
			},
			travelData: {
				prometheus: {
					enabled: new DefaultSetting("boolean", true),
					priority: new DefaultSetting("number", 1),
				},
				tornintel: {
					enabled: new DefaultSetting("boolean", true),
					priority: new DefaultSetting("number", 1),
				},
				yata: {
					enabled: new DefaultSetting("boolean", true),
					priority: new DefaultSetting("number", 2),
				},
			},
		},
		reporting: {},
	},
	filters: {
		hospital: {
			enabled: new DefaultSetting("boolean", true),
			timeStart: new DefaultSetting("number", 0),
			timeEnd: new DefaultSetting("number", 100),
			levelStart: new DefaultSetting("number", 0),
			levelEnd: new DefaultSetting("number", 100),
			faction: new DefaultSetting("string", ""),
			activity: new DefaultSetting<string[]>("array", []),
			revivesOn: new DefaultSetting("boolean", false),
		},
		jail: {
			enabled: new DefaultSetting("boolean", true),
			activity: new DefaultSetting<string[]>("array", []),
			faction: new DefaultSetting("string", "All"),
			timeStart: new DefaultSetting("number", 0),
			timeEnd: new DefaultSetting("number", 100),
			levelStart: new DefaultSetting("number", 1),
			levelEnd: new DefaultSetting("number", 100),
			scoreStart: new DefaultSetting("number", 0),
			scoreEnd: new DefaultSetting("number", 5000),
			bailCost: new DefaultSetting("number", -1),
		},
		racing: {
			enabled: new DefaultSetting("boolean", true),
			hideRaces: new DefaultSetting<string[]>("array", []),
			timeStart: new DefaultSetting("number", 0),
			timeEnd: new DefaultSetting("number", 48),
			driversMin: new DefaultSetting("number", 2),
			driversMax: new DefaultSetting("number", 100),
			lapsMin: new DefaultSetting("number", 1),
			lapsMax: new DefaultSetting("number", 100),
			track: new DefaultSetting<string[]>("array", []),
			name: new DefaultSetting("string", ""),
			exemptions: new DefaultSetting<string[]>("array", []),
		},
		containers: new DefaultSetting<{ [id: string]: boolean }>("object", {}),
		presets: new DefaultSetting<FilterPresetsMap>("object", {}),
		travel: {
			open: new DefaultSetting("boolean", false),
			type: new DefaultSetting("string", "basic"),
			categories: new DefaultSetting<string[]>("array", []),
			countries: new DefaultSetting<string[]>("array", []),
			hideOutOfStock: new DefaultSetting("boolean", false),
			applySalesTax: new DefaultSetting("boolean", false),
			sellAnonymously: new DefaultSetting("boolean", false),
		},
		abroadPeople: {
			enabled: new DefaultSetting("boolean", true),
			activity: new DefaultSetting<string[]>("array", []),
			status: new DefaultSetting<string[]>("array", []),
			levelStart: new DefaultSetting("number", 0),
			levelEnd: new DefaultSetting("number", 100),
			faction: new DefaultSetting("string", ""),
			special: {
				newPlayer: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				inCompany: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				inFaction: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				isDonator: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				hasBounties: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				bazaarOpen: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
			},
			estimates: new DefaultSetting<string[]>("array", []),
			ffScoreMax: new DefaultSetting<number | null>("number", null),
			ffScoreMin: new DefaultSetting<number | null>("number", null),
		},
		abroadItems: {
			enabled: new DefaultSetting("boolean", true),
			profitOnly: new DefaultSetting("boolean", false),
			outOfStock: new DefaultSetting("boolean", false),
			categories: new DefaultSetting<string[]>("array", []),
			taxes: new DefaultSetting<string[]>("array", []),
		},
		trade: {
			hideValues: new DefaultSetting("boolean", false),
		},
		gym: {
			specialist1: new DefaultSetting<SpecialGym | "none">("string", "none", (value) => value === "none" || isEnumValue(SpecialGym, value)),
			specialist2: new DefaultSetting<SpecialGym | "none">("string", "none", (value) => value === "none" || isEnumValue(SpecialGym, value)),
			strength: new DefaultSetting("boolean", false),
			speed: new DefaultSetting("boolean", false),
			defense: new DefaultSetting("boolean", false),
			dexterity: new DefaultSetting("boolean", false),
		},
		city: {
			highlightItems: new DefaultSetting("boolean", true),
		},
		items: {
			categoryValueCalculator: new DefaultSetting<{ category: string; mode: string }>("object", { category: "", mode: "combo" }),
		},
		bounties: {
			minLevel: new DefaultSetting("number", 1),
			maxLevel: new DefaultSetting("number", 100),
			hideUnavailable: new DefaultSetting("boolean", false),
		},
		properties: {
			enabled: new DefaultSetting("boolean", true),
			daysOnLeaseLow: new DefaultSetting("number", 1),
			daysOnLeaseHigh: new DefaultSetting("number", 100),
			status: new DefaultSetting("string", "all"),
			types: new DefaultSetting<string[]>("array", []),
		},
		userlist: {
			enabled: new DefaultSetting("boolean", true),
			activity: new DefaultSetting<string[]>("array", []),
			levelStart: new DefaultSetting("number", 0),
			levelEnd: new DefaultSetting("number", 100),
			special: {
				fedded: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				fallen: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				traveling: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				newPlayer: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				onWall: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				inCompany: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				inFaction: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				isDonator: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				inHospital: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				inJail: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				earlyDischarge: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				hasBounties: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				bazaarOpen: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
			},
			hospReason: {
				attackedBy: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				muggedBy: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				hospitalizedBy: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				other: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
			},
			estimates: new DefaultSetting<string[]>("array", []),
			ffScoreMax: new DefaultSetting<number>("number", null),
			ffScoreMin: new DefaultSetting<number>("number", null),
		},
		stocks: {
			enabled: new DefaultSetting("boolean", true),
			name: new DefaultSetting("string", ""),
			investment: {
				owned: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				benefit: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				passive: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				collectionReady: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
			},
			price: {
				price: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				profit: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
			},
		},
		faction: {
			enabled: new DefaultSetting("boolean", true),
			activity: new DefaultSetting<string[]>("array", []),
			levelStart: new DefaultSetting("number", 1),
			levelEnd: new DefaultSetting("number", 100),
			lastActionStart: new DefaultSetting("number", 0),
			lastActionEnd: new DefaultSetting("number", -1),
			status: new DefaultSetting<string[]>("array", []),
			position: new DefaultSetting("string", ""),
			special: {
				fedded: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				fallen: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				newPlayer: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				inCompany: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				isDonator: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
				isRecruit: new DefaultSetting<DuoCheckboxValue>("string", DuoCheckboxValue.BOTH),
			},
			ffScoreMax: new DefaultSetting<number>("number", null),
			ffScoreMin: new DefaultSetting<number>("number", null),
			revivable: new DefaultSetting<string[]>("array", []),
		},
		factionArmory: {
			enabled: new DefaultSetting("boolean", true),
			hideUnavailable: new DefaultSetting("boolean", false),
			weapons: {
				name: new DefaultSetting("string", ""),
				category: new DefaultSetting("string", ""),
				rarity: new DefaultSetting("string", ""),
				weaponType: new DefaultSetting("string", ""),
				damage: new DefaultSetting("string", ""),
				accuracy: new DefaultSetting("string", ""),
				weaponBonus: new DefaultSetting<WeaponBonusFilter[]>("array", []),
			},
			armor: {
				name: new DefaultSetting("string", ""),
				defence: new DefaultSetting("string", ""),
				set: new DefaultSetting("string", ""),
				armorBonus: new DefaultSetting("string", ""),
			},
			temporary: {
				name: new DefaultSetting("string", ""),
			},
			utilities: {
				name: new DefaultSetting("string", ""),
			},
		},
		factionRankedWar: {
			enabled: new DefaultSetting("boolean", true),
			activity: new DefaultSetting<string[]>("array", []),
			status: new DefaultSetting<string[]>("array", []),
			name: new DefaultSetting<string>("string", ""),
			levelStart: new DefaultSetting("number", 1),
			levelEnd: new DefaultSetting("number", 100),
			side: new DefaultSetting("string", "both"),
			estimates: new DefaultSetting<string[]>("array", []),
			ffScoreMax: new DefaultSetting<number>("number", null),
			ffScoreMin: new DefaultSetting<number>("number", null),
		},
		profile: {
			relative: new DefaultSetting("boolean", false),
			stats: new DefaultSetting<string[]>("array", []),
		},
		competition: {
			levelStart: new DefaultSetting("number", 1),
			levelEnd: new DefaultSetting("number", 100),
			estimates: new DefaultSetting<string[]>("array", []),
		},
		shops: {
			hideLoss: new DefaultSetting("boolean", false),
			hideUnder100: new DefaultSetting("boolean", false),
		},
		auction: {
			enabled: new DefaultSetting("boolean", true),
			weapons: {
				name: new DefaultSetting("string", ""),
				category: new DefaultSetting("string", ""),
				weaponType: new DefaultSetting("string", ""),
				damage: new DefaultSetting("string", ""),
				accuracy: new DefaultSetting("string", ""),
				weaponBonus: new DefaultSetting<WeaponBonusFilter[]>("array", []),
				quality: new DefaultSetting("string", ""),
			},
			armor: {
				name: new DefaultSetting("string", ""),
				defence: new DefaultSetting("string", ""),
				set: new DefaultSetting("string", ""),
				armorBonus: new DefaultSetting("string", ""),
			},
			items: {
				name: new DefaultSetting("string", ""),
				category: new DefaultSetting("string", ""),
			},
		},
		enemies: {
			enabled: new DefaultSetting("boolean", true),
			activity: new DefaultSetting<string[]>("array", []),
			levelStart: new DefaultSetting("number", 0),
			levelEnd: new DefaultSetting("number", 100),
			estimates: new DefaultSetting<string[]>("array", []),
			ffScoreMax: new DefaultSetting<number>("number", null),
			ffScoreMin: new DefaultSetting<number>("number", null),
		},
		friends: {
			enabled: new DefaultSetting("boolean", true),
			activity: new DefaultSetting<string[]>("array", []),
			levelStart: new DefaultSetting("number", 0),
			levelEnd: new DefaultSetting("number", 100),
		},
		targets: {
			enabled: new DefaultSetting("boolean", true),
			activity: new DefaultSetting<string[]>("array", []),
			levelStart: new DefaultSetting("number", 0),
			levelEnd: new DefaultSetting("number", 100),
			estimates: new DefaultSetting<string[]>("array", []),
			ffScoreMax: new DefaultSetting<number>("number", null),
			ffScoreMin: new DefaultSetting<number>("number", null),
		},
		elimination: {
			enabled: new DefaultSetting("boolean", true),
			activity: new DefaultSetting<string[]>("array", []),
			levelStart: new DefaultSetting("number", 0),
			levelEnd: new DefaultSetting("number", 100),
			ffScoreMax: new DefaultSetting<number>("number", null),
			ffScoreMin: new DefaultSetting<number>("number", null),
		},
		oc2: {
			enabled: new DefaultSetting("boolean", true),
			difficulty: new DefaultSetting<number[]>("array", []),
			status: new DefaultSetting<string[]>("array", []),
		},
		pickpocketing: {
			enabled: new DefaultSetting("boolean", true),
			tiers: new DefaultSetting<string[]>("array", []),
			builds: new DefaultSetting<string[]>("array", []),
		},
		searchForCash: {
			minChance: new DefaultSetting("number", 0),
		},
	},
	userdata: new DefaultSetting<StoredUserdata>("object", { date: -1 } as StoredUserdata),
	torndata: new DefaultSetting<StoredTorndata>("object", { date: -2 } as StoredTorndata),
	stockdata: {
		date: new DefaultSetting("number", 0),
		stocks: new DefaultSetting<StoredStocks>("array", []),
	},
	factiondata: new DefaultSetting<StoredFactiondata>("object", {} as StoredFactiondata),
	companydata: new DefaultSetting<StoredCompanydata>("object", {} as StoredCompanydata),
	localdata: {
		nativeFilters: {
			friends: new DefaultSetting("string", ""),
			enemies: new DefaultSetting("string", ""),
			targets: new DefaultSetting("string", ""),
		},
		tradeMessage: new DefaultSetting("number", 0),
		popup: {
			calculatorItems: new DefaultSetting<{ id: string; amount: number }[]>("array", []),
		},
		chatResize: new DefaultSetting<StoredResizableChats>("object", {}),
		feedHidden: new DefaultSetting<StoredHiddenFeeds>("object", {}),
		threadsHiddenInFeed: new DefaultSetting<number[]>("array", []),
		hiddenTravelInventory: new DefaultSetting("boolean", false),
	},
	stakeouts: new DefaultSetting<StoredStakeouts>("object", { list: [], date: 0 }),
	factionStakeouts: new DefaultSetting<StoredFactionStakeouts>("object", { list: [], date: 0 }),
	attackHistory: {
		fetchData: new DefaultSetting("boolean", true),
		lastAttack: new DefaultSetting("number", 0),
		history: new DefaultSetting<AttackHistoryMap>("object", {}),
	},
	notes: {
		sidebar: {
			text: new DefaultSetting("string", ""),
			height: new DefaultSetting("string", "22px"),
		},
		profile: new DefaultSetting<StoredProfileNotes>("object", {}),
	},
	quick: {
		items: new DefaultSetting<QuickItem[]>("array", []),
		factionItems: new DefaultSetting<QuickItem[]>("array", []),
		crimes: new DefaultSetting<QuickCrime[]>("array", []),
		jail: new DefaultSetting<QuickJail[]>("array", []),
	},
	cache: new DefaultSetting<DatabaseCache>("object", {}),
	npcs: new DefaultSetting<StoredNpcs>("object", {} as StoredNpcs),
	notificationHistory: new DefaultSetting<TTNotification[]>("array", []),
	notifications: {
		events: new DefaultSetting<NotificationMap>("object", {}),
		messages: new DefaultSetting<NotificationMap>("object", {}),
		newDay: new DefaultSetting<NotificationMap>("object", {}),
		energy: new DefaultSetting<NotificationMap>("object", {}),
		happy: new DefaultSetting<NotificationMap>("object", {}),
		nerve: new DefaultSetting<NotificationMap>("object", {}),
		life: new DefaultSetting<NotificationMap>("object", {}),
		travel: new DefaultSetting<NotificationMap>("object", {}),
		drugs: new DefaultSetting<NotificationMap>("object", {}),
		boosters: new DefaultSetting<NotificationMap>("object", {}),
		medical: new DefaultSetting<NotificationMap>("object", {}),
		hospital: new DefaultSetting<NotificationMap>("object", {}),
		chain: new DefaultSetting<NotificationMap>("object", {}),
		chainCount: new DefaultSetting<NotificationMap>("object", {}),
		stakeouts: new DefaultSetting<NotificationMap>("object", {}),
		npcs: new DefaultSetting<NotificationMap>("object", {}),
		offline: new DefaultSetting<NotificationMap>("object", {}),
		missionsLimit: new DefaultSetting<NotificationMap>("object", {}),
		missionsExpire: new DefaultSetting<NotificationMap>("object", {}),
		refillEnergy: new DefaultSetting<NotificationMap>("object", {}),
		refillNerve: new DefaultSetting<NotificationMap>("object", {}),
	},
	migrations: new DefaultSetting<StoredMigration[]>("array", []),
};

export function getDefaultStorage(defaultStorage: { [key: string]: any }) {
	const newStorage: { [key: string]: any } = {};

	for (const key in defaultStorage) {
		if (typeof defaultStorage[key] === "object") {
			const setting = defaultStorage[key];
			if (setting instanceof DefaultSetting && "defaultValue" in setting) {
				switch (typeof setting.defaultValue) {
					case "function":
						newStorage[key] = setting.defaultValue();
						break;
					case "boolean":
					case "number":
					case "string":
						newStorage[key] = setting.defaultValue;
						break;
					case "object":
					default:
						newStorage[key] = structuredClone(setting.defaultValue);
						break;
				}
			} else {
				newStorage[key] = getDefaultStorage(defaultStorage[key]);
			}
		} else {
			newStorage[key] = defaultStorage[key];
		}
	}

	return newStorage;
}

type ExtractDefaultSettingType<T> = T extends DefaultSetting<infer U> ? U : T extends object ? { [K in keyof T]: ExtractDefaultSettingType<T[K]> } : T;

export type DefaultStorageType = ExtractDefaultSettingType<typeof DEFAULT_STORAGE>;

export type StoredNpcs = {
	next_update: number;
	service: string;
} & (
	| {
			targets: {
				[id: string]: StoredNpc;
			};
			planned?: number | false;
			reason?: string;
	  }
	| { error: string }
);

export interface StoredNpc {
	name: string;
	levels: {
		1: number;
		2: number;
		3: number;
		4: number;
		5: number;
		[key: number]: number;
	};
	current?: number;
	scheduled?: boolean;
	order?: number;
}

export type StoredUserdata = FetchedUserdata & {
	date: number;
	dateBasic: number;
	datePassive: number;
	userCrime?: number;
};

export interface StoredFactionStakeouts {
	date: number;
	list: FactionStakeoutEntry[];
}

export interface FactionStakeoutEntry {
	id: number;
	order: number;
	alerts: {
		chainReaches: number | false;
		memberCountDrops: number | false;
		rankedWarStarts: boolean;
		inRaid: boolean;
		inTerritoryWar: boolean;
	};
	info: {
		name: string;
		chain: number;
		respect: number;
		members: {
			current: number;
			maximum: number;
		};
		rankedWar: boolean;
		raid: boolean;
		territoryWar: boolean;
	} | null;
}

interface StoredStockNotifications {
	[id: string]: { priceFalls: number; priceReaches: number };
}

export interface StoredFactiondataNoAccess {
	access: "none";
	error?: any;
	retry?: number;
}
export type StoredFactiondataBasic = { access: "basic"; retry?: number } & FetchedFactiondataBasic;
type StoredFactiondataFullAccess = { access: "full_access"; userCrime: number } & FetchedFactiondataWithAccess;
export type StoredFactiondata = (StoredFactiondataNoAccess | StoredFactiondataBasic | StoredFactiondataFullAccess) & { date: number };

export interface StoredCompanydataNoAccess {
	access: "none";
	error?: any;
	retry?: number;
}
export type StoredCompanydataBasic = { access: "basic"; retry?: number } & FetchedCompanydataBasic;
type StoredCompanydataWithAccess = { access: "director" } & FetchedCompanydataWithAccess;
export type StoredCompanydata = (StoredCompanydataNoAccess | StoredCompanydataBasic | StoredCompanydataWithAccess) & { date: number };

export type StoredTorndata = FetchedTorndata & { itemsMap: Record<number | string, TornItem>; date: number; statsStale?: boolean };

export type StoredStocks = TornStock[];
export interface StakeoutData {
	id: number;
	order: number;
	info: {
		name: string;
		last_action: {
			status: UserLastActionStatusEnum;
			relative: string;
			timestamp: number;
		};
		life: {
			current: number;
			maximum: number;
		};
		status: {
			state: string;
			color: string;
			until: number | null;
			description: string;
		};
		isRevivable: boolean;
	} | null;
	alerts: {
		okay: boolean;
		hospital: boolean;
		flying: boolean;
		landing: boolean;
		online: boolean;
		idle: boolean;
		goesOffline: boolean;
		life: number | false;
		offline: number | false;
		revivable: boolean;
	};
	label: string;
}

export interface StoredStakeouts {
	date: number;
	list: StakeoutData[];
}

interface QuickCrime {
	step: string;
	nerve: number;
	name: string;
	icon: string;
	text: string;
}
export type QuickJail = "bust" | "bail";

export interface TTFullNotification {
	title: string;
	message: string;
	url?: string;
	date: number;
	type?: string;
	key?: string | number;
	seen?: boolean;
}
export type TTNotification = TTFullNotification | { combined: true };
export interface NotificationMap {
	[key: string]: TTNotification;
}
interface StoredProfileNotes {
	[id: string]: { height: string; text: string };
}
export interface AttackHistory {
	name: string;
	defend: number;
	defend_lost: number;
	lose: number;
	stalemate: number;
	win: number;
	stealth: number;
	mug: number;
	hospitalise: number;
	leave: number;
	arrest: number;
	assist: number;
	special: number;
	escapes: number;
	respect: number[];
	respect_base: number[];
	lastAttack: number;
	lastAttackCode: string;
	latestFairFightModifier?: number;
}
interface AttackHistoryMap {
	[id: number]: AttackHistory;
}

export interface WeaponBonusFilter {
	bonus: string;
	value: number;
}

export type InternalPageTheme = "default" | "dark" | "light";
