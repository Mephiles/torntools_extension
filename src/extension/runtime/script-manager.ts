import "@common/utils/global/globalStyle.css";
import "@common/utils/global/globalVariables.css";
import { setupAttackLoaderPage } from "@common/pages/attack-loader-page.ts";
import { setupAuctionHousePage } from "@common/pages/auction-house-page";
import { setupBazaarPage } from "@common/pages/bazaar-page.ts";
import { setupBountiesPage } from "@common/pages/bounties-page";
import { setupCompanyPage } from "@common/pages/company-page";
import { setupCrimesV1Page } from "@common/pages/crimes1-page";
import { setupCrimesV2Page } from "@common/pages/crimes2-page";
import { setupEliminationPage } from "@common/pages/elimination-page.ts";
import { setupFactionsPage } from "@common/pages/factions-page";
import { runGlobalPageScripts } from "@common/pages/global-page";
import { setupGymPage } from "@common/pages/gym-page";
import { setupHospitalPage } from "@common/pages/hospital-page";
import { setupItemPage } from "@common/pages/item-page";
import { setupItemMarketPage } from "@common/pages/itemmarket-page";
import { setupJailPage } from "@common/pages/jail-page";
import { setupMissionsPage } from "@common/pages/missions-page";
import { setupPropertiesPage } from "@common/pages/properties-page";
import { setupRacingPage } from "@common/pages/racing-page.ts";
import { setupTradePage } from "@common/pages/trade-page";
import { setupTravelAbroadPage } from "@common/pages/travel-abroad-page";
import { setupTravelHomePage } from "@common/pages/travel-home-page";
import { setupUserlistPage } from "@common/pages/userlist-page";
import { FEATURE_MANAGER } from "@common/utilities/context";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { logger } from "@common/utilities/logging/logger";
import { initializeDatabase } from "@common/utilities/storage/database";
import { getPage } from "@common/utilities/torn";
import AbroadEnergyWarningFeature from "@features/abroad-energy-warning/abroad-energy-warning";
import AbroadItemsFilterFeature from "@features/abroad-items-filter/abroad-items-filter";
import AbroadPeopleFilterFeature from "@features/abroad-people-filter/abroad-people-filter";
import AchievementsFeature from "@features/achievements/achievements";
import AddDebugInfoFeature from "@features/add-debug-info/add-debug-info";
import AgeToWordsFeature from "@features/age-to-words/age-to-words";
import AlcoholNerveFeature from "@features/alcohol-nerve/alcohol-nerve";
import AlignLeftFeature from "@features/align-left/align-left";
import ArmoryFilterFeature from "@features/armory-filter/armory-filter";
import ArmoryWorthFeature from "@features/armory-worth/armory-worth";
import AttackTimeoutWarningFeature from "@features/attack-timeout-warning/attack-timeout-warning";
import AuctionHouseFilterFeature from "@features/auction-house-filter/auction-house-filter";
import AuctionHouseMovePaginationFeature from "@features/auction-house-move-pagination/auction-house-move-pagination";
import AveragePersonalStatFeature from "@features/average-personal-stat/average-personal-stat";
import BalanceWarningFeature from "@features/balance-warning/balance-warning.ts";
import BankInvestmentDueTimeFeature from "@features/bank-investment-due-time/bank-investment-due-time";
import BankInvestmentInfoFeature from "@features/bank-investment-info/bank-investment-info";
import BarLinksFeature from "@features/bar-links/bar-links";
import BazaarItemHighlightFeature from "@features/bazaar-item-highlight/bazaar-item-highlight.ts";
import BazaarMarketFeature from "@features/bazaar-market/bazaar-market.svelte";
import BazaarSubVendorItemsFeature from "@features/bazaar-sub-vendor-items/bazaar-sub-vendor-items";
import BazaarWorthFeature from "@features/bazaar-worth/bazaar-worth";
import BlackjackStrategyFeature from "@features/blackjack-strategy/blackjack-strategy";
import BookEffectFeature from "@features/book-effect/book-effect";
import BountyFilterFeature from "@features/bounty-filter/bounty-filter";
import CanEnergyFeature from "@features/can-energy/can-energy";
import CandyHappyFeature from "@features/candy-happy/candy-happy";
import CarWinPercentageFeature from "@features/car-win-percentage/car-win-percentage";
import CasinoNetTotalFeature from "@features/casino-net-total/casino-net-total";
import CategoryValueCalculatorFeature from "@features/category-value-calculator/category-value-calculator";
import ChatAutocompleteFeature from "@features/chat-autocomplete/chat-autocomplete";
import ChatFontSizeFeature from "@features/chat-font-size/chat-font-size";
import ChatHighlightFeature from "@features/chat-highlight/chat-highlight";
import CityItemsFeature from "@features/city-items/city-items";
import CleanFlightFeature from "@features/clean-flight/clean-flight";
import ClickableBalancesFeature from "@features/clickable-balances/clickable-balances";
import CollapsibleAreasFeature from "@features/collapsible-areas/collapsible-areas";
import ColoredChatFeature from "@features/colored-chat/colored-chat";
import CompanyAddictionFeature from "@features/company-addiction/company-addiction";
import CompanyIDFeature from "@features/company-id/company-id";
import CompanySpecialsFeature from "@features/company-specials/company-specials";
import CompanyStockFillFeature from "@features/company-stock-fill/company-stock-fill";
import ComputerLinkFeature from "@features/computer-link/computer-link";
import CooldownEndTimesFeature from "@features/cooldown-end-times/cooldown-end-times";
import CostToNextStockFeature from "@features/cost-to-next-stock/cost-to-next-stock";
import CreatorMessagesFeature from "@features/creator-messages/creator-messages";
import CreatorsFeature from "@features/creators/creators";
import CrimeValueFeature from "@features/crime-value/crime-value";
import CSVChainReportFeature from "@features/csv-chain-report/csv-chain-report";
import { CSVChallengeContributionsFeature } from "@features/csv-challenge-contributions/csv-challenge-contributions";
import CSVRaidReportFeature from "@features/csv-raid-report/csv-raid-report";
import CSVRankedWarReportFeature from "@features/csv-ranked-war-report/csv-ranked-war-report";
import CSVWarReportFeature from "@features/csv-war-report/csv-war-report";
import CustomLinksFeature from "@features/custom-links/custom-links";
import DisableAllyAttacksFeature from "@features/disable-ally-attacks/disable-ally-attacks";
import DisableAllyAttacksLoaderFeature from "@features/disable-ally-attacks/disable-ally-attacks-loader";
import DisplayCaseWorthFeature from "@features/display-case-worth/display-case-worth";
import DrugDetailsFeature from "@features/drug-details/drug-details";
import EasterEggsFeature from "@features/easter-eggs/easter-eggs";
import EducationFinishTimeFeature from "@features/education-finish-time/education-finish-time";
import EffectiveBattleStatsFeature from "@features/effective-battle-stats/effective-battle-stats";
import EfficientRehabFeature from "@features/efficient-rehab/efficient-rehab";
import EliminationFilterFeature from "@features/elimination-filter/elimination-filter.ts";
import EmployeeEffectivenessFeature from "@features/employee-effectiveness/employee-effectiveness";
import EmployeeInactivityWarningFeature from "@features/employee-inactivity-warning/employee-inactivity-warning";
import EnemyFilterFeature from "@features/enemy-filter/enemy-filter";
import EnergyWarningFeature from "@features/energy-warning/energy-warning";
import EventWorthFeature from "@features/event-worth/event-worth";
import FactionIDFeature from "@features/faction-id/faction-id";
import FactionMemberFilterFeature from "@features/faction-member-filter/faction-member-filter";
import FactionOCTimeFeature from "@features/faction-oc-time/faction-oc-time";
import FactionQuickItemsFeature from "@features/faction-quick-items/faction-quick-items";
import FactionStakeoutsFeature from "@features/faction-stakeouts/faction-stakeouts";
import FactionWarOnlineCountsFeature from "@features/faction-war-online-counts/faction-war-online-counts";
import FairAttackFeature from "@features/fair-attack/fair-attack";
import FastHuntingFeature from "@features/fast-hunting/fast-hunting.ts";
import FFScouterAttackFeature from "@features/ff-scouter/ff-scouter-attack";
import FFScouterFactionFeature from "@features/ff-scouter/ff-scouter-faction";
import FFScouterGaugeFeature from "@features/ff-scouter/ff-scouter-gauge";
import FFScouterMiniProfileFeature from "@features/ff-scouter/ff-scouter-mini-profile";
import FFScouterProfileFeature from "@features/ff-scouter/ff-scouter-profile";
import AbroadAutoFillMaxFeature from "@features/fill-max/abroad-auto-fill-max";
import BazaarFillMaxFeature from "@features/fill-max/bazaar-fill-max";
import ItemMarketFillMaxFeature from "@features/fill-max/item-market-fill-max";
import ShopsFillMaxFeature from "@features/fill-max/shops-fill-max";
import TravelFillMaxFeature from "@features/fill-max/travel-fill-max";
import FlyingTimeFeature from "@features/flying-time/flying-time";
import FoldFactionInfoboxFeature from "@features/fold-faction-infobox/fold-faction-infobox";
import ForumMenuFeature from "@features/forum-menu/forum-menu";
import ForumWarningFeature from "@features/forum-warning/forum-warning";
import FriendFilterFeature from "@features/friend-filter/friend-filter";
import FriendlyFireFeature from "@features/friendly-fire/friendly-fire";
import FullFactionInfoboxFeature from "@features/full-faction-infobox/full-faction-infobox";
import GreyCompletedCoursesFeature from "@features/grey-completed-courses/grey-completed-courses";
import GymDisableStatsFeature from "@features/gym-disable-stats/gym-disable-stats";
import GymGainEstimateFeature from "@features/gym-gain-estimate/gym-gain-estimate";
import GymGraphFeature from "@features/gym-graph/gym-graph";
import GymProgressFeature from "@features/gym-progress/gym-progress";
import GymSteadfastFeature from "@features/gym-steadfast/gym-steadfast";
import GymSwitchFeature from "@features/gym-switch/gym-switch";
import GymTitlesFeature from "@features/gym-titles/gym-titles";
import HideAttackButtonsFeature from "@features/hide-attack-buttons/hide-attack-buttons";
import HideBazaarBannerFeature from "@features/hide-bazaar-banner/hide-bazaar-banner";
import HideCasinoGamesFeature from "@features/hide-casino-games/hide-casino-games";
import HideChatFeature from "@features/hide-chat/hide-chat";
import HideCrimeFlavourTextFeature from "@features/hide-crime-flavour-text/hide-crime-flavour-text";
import HideGymHighlightFeature from "@features/hide-gym-highlight/hide-gym-highlight";
import HideIconsFeature from "@features/hide-icons/hide-icons";
import HideLeaveButtonsFeature from "@features/hide-leave-buttons/hide-leave-buttons";
import HideLevelUpgradeFeature from "@features/hide-level-upgrade/hide-level-upgrade";
import HideNewspaperHighlightFeature from "@features/hide-newspaper-highlight/hide-newspaper-highlight";
import HideStocksFeature from "@features/hide-stocks/hide-stocks";
import HideTooManyItemsWarningFeature from "@features/hide-too-many-items-warning/hide-too-many-items-warning";
import HideTravelInventoryFeature from "@features/hide-travel-inventory/hide-travel-inventory";
import HideTutorialsFeature from "@features/hide-tutorials/hide-tutorials";
import HighLowHelperFeature from "@features/high-low-helper/high-low-helper";
import HighlightBloodBagsFeature from "@features/highlight-blood-bags/highlight-blood-bags";
import HighlightCheapItemsFeature from "@features/highlight-cheap-items/highlight-cheap-items";
import HighlightEnergyRefillFeature from "@features/highlight-energy-refill/highlight-energy-refill";
import HighlightNerveRefillFeature from "@features/highlight-nerve-refill/highlight-nerve-refill";
import HighlightOCFeature from "@features/highlight-oc/highlight-oc";
import HighlightOwnFactionRowFeature from "@features/highlight-own-faction-row/highlight-own-faction-row";
import HighlightPropertiesFeature from "@features/highlight-properties/highlight-properties";
import HospitalFilterFeature from "@features/hospital-filter/hospital-filter";
import ItemMarketLeftBarFeature from "@features/item-market-left-bar/item-market-left-bar";
import ItemValuesFeature from "@features/item-values/item-values";
import JailFilterFeature from "@features/jail-filter/jail-filter";
import JobSpecialsFeature from "@features/job-specials/job-specials";
import JobPointsTooltipFeature from "@features/jobpoints-tooltip/jobpoints-tooltip";
import LandingTimeFeature from "@features/landing-time/landing-time";
import LastActionCompanyFeature from "@features/last-action/last-action-company";
import LastActionFactionFeature from "@features/last-action/last-action-faction";
import LeasePriceRecommendationFeature from "@features/lease-price-recommendation/lease-price-recommendation";
import LiveNetworthFeature from "@features/live-networth/live-networth";
import LotteryChanceFeature from "@features/lottery-chance/lottery-chance";
import MarketIconsFeature from "@features/market-icons/market-icons";
import MedicalLifeFeature from "@features/medical-life/medical-life";
import MemberInactivityWarningFeature from "@features/member-inactivity-warning/member-inactivity-warning";
import MemberInfoFeature from "@features/member-info/member-info";
import MemberRankFeature from "@features/member-rank/member-rank";
import MiniProfileLastActionFeature from "@features/mini-profile-last-action/mini-profile-last-action";
import { MissingBooksFeature } from "@features/missing-books/missing-books";
import { MissingFlowersFeature, MissingPlushiesFeature } from "@features/missing-sets/missing-sets";
import MissionHintsFeature from "@features/mission-hints/mission-hints";
import MissionRewardsFeature from "@features/mission-rewards/mission-rewards";
import MuseumAutoFillFeature from "@features/museum-auto-fill/museum-auto-fill";
import MuseumMarketLinkFeature from "@features/museum-market-link/museum-market-link";
import StockDividendNoConfirmFeature from "@features/no-confirm-stock-dividend/no-confirm-stock-dividend";
import NoConfirmAbroadBuyFeature from "@features/no-confirm/no-confirm-abroad-buy";
import NoConfirmItemsFeature from "@features/no-confirm/no-confirm-items";
import NoConfirmPointsMarketFeature from "@features/no-confirm/no-confirm-points-market";
import NoConfirmPropertiesFeature from "@features/no-confirm/no-confirm-properties";
import NoConfirmTradeFeature from "@features/no-confirm/no-confirm-trade";
import NoOutsideLinkAlertFeature from "@features/no-outside-link-alert/no-outside-link-alert";
import NPCLootTimesFeature from "@features/npc-loot-times/npc-loot-times";
import OCAvailablePlayersFeature from "@features/oc-available-players/oc-available-players";
import OCLastActionFeature from "@features/oc-last-action/oc-last-action";
import OCNNBFeature from "@features/oc-nnb/oc-nnb";
import OCSubmitScenariosFeature from "@features/oc-submit-scenarios/oc-submit-scenarios.ts";
import OCTimeFeature from "@features/oc-time/oc-time";
import OCTimesFeature from "@features/oc-times/oc-times";
import OCWeightsFeature from "@features/oc-weights/oc-weights.ts";
import OC2FilterFeature from "@features/oc2-filter/oc2-filter";
import OC2TimeFeature from "@features/oc2-time/oc2-time";
import OnlyNewFeedFeature from "@features/only-new-feed/only-new-feed";
import OpenOCFeature from "@features/open-oc/open-oc";
import OpenedSupplyPackValueFeature from "@features/opened-supply-pack-value/opened-supply-pack-value";
import PageTitleFeature from "@features/page-title/page-title";
import PersistentListFilterFeature from "@features/persistent-list-filter/persistent-list-filter";
import PickpocketingFilterFeature from "@features/pickpocketing-filter/pickpocketing-filter";
import PointsValueFeature from "@features/points-value/points-value";
import PokerProfileLinksFeature from "@features/poker-profile-links/poker-profile-links";
import PreferenceSettingsFeature from "@features/preference-settings/preference-settings";
import PreventJoinAttacksFeature from "@features/prevent-join-attacks/prevent-join-attacks.ts";
import ProfileBoxFeature from "@features/profile-box/profile-box";
import ProfileIDFeature from "@features/profile-id/profile-id";
import ProfileNotesFeature from "@features/profile-notes/profile-notes";
import PropertiesFilterFeature from "@features/properties-filter/properties-filter.ts";
import PropertyHappinessFeature from "@features/property-happiness/property-happiness";
import PropertyValuesFeature from "@features/property-values/property-values";
import QuickCrimesFeature from "@features/quick-crimes/quick-crimes";
import QuickItemsFeature from "@features/quick-items/quick-items";
import RaceCarSelectorFeature from "@features/race-car-selector/race-car-selector.ts";
import RacingFilterFeature from "@features/racing-filter/racing-filter";
import RacingUpgradesFeature from "@features/racing-upgrades/racing-upgrades";
import RankedWarFilterFeature from "@features/ranked-war-filter/ranked-war-filter";
import RankedWarValueFeature from "@features/ranked-war-value/ranked-war-value";
import RecommendedNNBFeature from "@features/recommended-nnb/recommended-nnb";
import RemindersFeature from "@features/reminders/reminders.svelte";
import ResizableChatFeature from "@features/resizable-chat/resizable-chat";
import ReviveRequestFeature from "@features/revive-request/revive-request";
import RWTimerFeature from "@features/rw-timer/rw-timer";
import SearchChatFeature from "@features/search-chat/search-chat";
import SearchForCashChanceFilterFeature from "@features/search-for-cash-chance-filter/search-for-cash-chance-filter";
import SettingsLinkFeature from "@features/settings-link/settings-link";
import ShopFiltersFeature from "@features/shop-filters/shop-filters";
import ShopProfitsFeature from "@features/shop-profits/shop-profits";
import ShopValuesFeature from "@features/shop-values/shop-values";
import ShowFactionSpyFeature from "@features/show-faction-spy/show-faction-spy";
import SidebarNotesFeature from "@features/sidebar-notes/sidebar-notes";
import SpecialistGymsFeature from "@features/specialist-gyms/specialist-gyms.svelte";
import StackingModeFeature from "@features/stacking-mode/stacking-mode";
import StatsEstimateAbroadFeature from "@features/stats-estimate/stats-estimate-abroad";
import StatsEstimateAttacksFeature from "@features/stats-estimate/stats-estimate-attacks";
import StatsEstimateBountiesFeature from "@features/stats-estimate/stats-estimate-bounties";
import StatsEstimateEnemiesFeature from "@features/stats-estimate/stats-estimate-enemies";
import StatsEstimateFactionMembersFeature from "@features/stats-estimate/stats-estimate-faction-members";
import StatsEstimateFactionRankedWarsFeature from "@features/stats-estimate/stats-estimate-faction-ranked-wars";
import StatsEstimateFactionWarsFeature from "@features/stats-estimate/stats-estimate-faction-wars";
import StatsEstimateHOFFeature from "@features/stats-estimate/stats-estimate-hof";
import StatsEstimateProfileFeature from "@features/stats-estimate/stats-estimate-profile";
import StatsEstimateTargetsFeature from "@features/stats-estimate/stats-estimate-targets";
import StatsEstimateUserlistFeature from "@features/stats-estimate/stats-estimate-userlist";
import StatusIndicatorFeature from "@features/status-indicator/status-indicator";
import StockAcronymsFeature from "@features/stock-acronyms/stock-acronyms";
import StocksFilterFeature from "@features/stocks-filter/stocks-filter";
import StocksMoneyInputFeature from "@features/stocks-money-input/stocks-money-input";
import TargetFilterFeature from "@features/target-filter/target-filter";
import TotalChallengeContributionsFeature from "@features/total-challenge-contributions/total-challenge-contributions";
import TotalItemCostFeature from "@features/total-item-cost/total-item-cost";
import TotalPortfolioValueFeature from "@features/total-portfolio-value/total-portfolio-value";
import TradeOpenChatFeature from "@features/trade-open-chat/trade-open-chat";
import TradeTimerFeature from "@features/trade-timer/trade-timer";
import TradeValuesFeature from "@features/trade-values/trade-values";
import TravelCooldownsFeature from "@features/travel-cooldowns/travel-cooldowns";
import TravelItemProfitsFeature from "@features/travel-item-profits/travel-item-profits";
import TravelTabTitleTimerFeature from "@features/travel-tab-title-timer/travel-tab-title-timer";
import TravelTableFeature from "@features/travel-table/travel-table";
import TravelSyncFeature from "@features/travel-table/travel-table-sync";
import UpdateNoticeFeature from "@features/update-notice/update-notice";
import UpgradeRequiredRespectFeature from "@features/upgrade-required-respect/upgrade-required-respect";
import UrlFillFeature from "@features/url-fill/url-fill";
import UserAliasChatFeature from "@features/user-alias/user-alias-chat";
import UserAliasProfileFeature from "@features/user-alias/user-alias-profile";
import UserAliasUserlistFeature from "@features/user-alias/user-alias-userlist";
import UserlistFilterFeature from "@features/userlist-filter/userlist-filter";
import VirusTimerFeature from "@features/virus-timer/virus-timer";
import WarFinishTimesFeature from "@features/war-finish-times/war-finish-times";
import ChainReportHighlightFeature from "@features/war-report-highlight/chain-report-highlight";
import WarReportHighlightFeature from "@features/war-report-highlight/war-report-highlight";
import WarnCrimeFeature from "@features/warn-crime/warn-crime";
import WeaponBonusInformationFeature from "@features/weapon-bonus-information/weapon-bonus-information";
import WeaponExperienceFeature from "@features/weapon-experience/weapon-experience";

export async function scriptManager() {
	void initializeDatabase();

	const title = await requireElement("title");
	if (title.textContent.startsWith("Scheduled Maintenance")) return;

	/*
	 * Feature Management
	 */
	// Very time-sensitive scripts first
	FEATURE_MANAGER.registerFeature(new AlignLeftFeature());

	runGlobalPageScripts();
	FEATURE_MANAGER.registerFeature(new HideChatFeature());
	FEATURE_MANAGER.registerFeature(new MiniProfileLastActionFeature());
	FEATURE_MANAGER.registerFeature(new ChatAutocompleteFeature());
	FEATURE_MANAGER.registerFeature(new ChatHighlightFeature());
	FEATURE_MANAGER.registerFeature(new ColoredChatFeature());
	FEATURE_MANAGER.registerFeature(new ChatFontSizeFeature());
	FEATURE_MANAGER.registerFeature(new FFScouterGaugeFeature());
	FEATURE_MANAGER.registerFeature(new FFScouterMiniProfileFeature());
	FEATURE_MANAGER.registerFeature(new SearchChatFeature());
	FEATURE_MANAGER.registerFeature(new TradeTimerFeature());
	FEATURE_MANAGER.registerFeature(new UserAliasChatFeature());
	FEATURE_MANAGER.registerFeature(new ResizableChatFeature());
	FEATURE_MANAGER.registerFeature(new NoOutsideLinkAlertFeature());
	FEATURE_MANAGER.registerFeature(new RemindersFeature());

	const page = getPage();
	if (!isRecaptcha(page)) {
		FEATURE_MANAGER.registerFeature(new PointsValueFeature());
		FEATURE_MANAGER.registerFeature(new RWTimerFeature());
		FEATURE_MANAGER.registerFeature(new ReviveRequestFeature());
		FEATURE_MANAGER.registerFeature(new CustomLinksFeature());
		FEATURE_MANAGER.registerFeature(new CollapsibleAreasFeature());
		FEATURE_MANAGER.registerFeature(new HideLeaveButtonsFeature());
		FEATURE_MANAGER.registerFeature(new HideLevelUpgradeFeature());
		FEATURE_MANAGER.registerFeature(new HideTutorialsFeature());
		FEATURE_MANAGER.registerFeature(new HideIconsFeature());
		FEATURE_MANAGER.registerFeature(new HideGymHighlightFeature());
		FEATURE_MANAGER.registerFeature(new HideNewspaperHighlightFeature());
		FEATURE_MANAGER.registerFeature(new HighlightEnergyRefillFeature());
		FEATURE_MANAGER.registerFeature(new HighlightNerveRefillFeature());
		FEATURE_MANAGER.registerFeature(new HighlightPropertiesFeature());
		FEATURE_MANAGER.registerFeature(new JobPointsTooltipFeature());
		FEATURE_MANAGER.registerFeature(new AchievementsFeature());
		FEATURE_MANAGER.registerFeature(new CompanyAddictionFeature());
		FEATURE_MANAGER.registerFeature(new CooldownEndTimesFeature());
		FEATURE_MANAGER.registerFeature(new EasterEggsFeature());
		FEATURE_MANAGER.registerFeature(new FactionOCTimeFeature());
		FEATURE_MANAGER.registerFeature(new NPCLootTimesFeature());
		FEATURE_MANAGER.registerFeature(new OCTimeFeature());
		FEATURE_MANAGER.registerFeature(new OC2TimeFeature());
		FEATURE_MANAGER.registerFeature(new BarLinksFeature());
		FEATURE_MANAGER.registerFeature(new SettingsLinkFeature());
		FEATURE_MANAGER.registerFeature(new PersistentListFilterFeature());
		FEATURE_MANAGER.registerFeature(new SidebarNotesFeature());
		FEATURE_MANAGER.registerFeature(new StackingModeFeature());
		FEATURE_MANAGER.registerFeature(new UpdateNoticeFeature());
		FEATURE_MANAGER.registerFeature(new VirusTimerFeature());
		FEATURE_MANAGER.registerFeature(new UrlFillFeature());
	}

	if (page === "bank") {
		FEATURE_MANAGER.registerFeature(new BankInvestmentInfoFeature());
		FEATURE_MANAGER.registerFeature(new BankInvestmentDueTimeFeature());
	} else if (page === "displaycase") {
		FEATURE_MANAGER.registerFeature(new DisplayCaseWorthFeature());
	} else if (page === "education") {
		FEATURE_MANAGER.registerFeature(new EducationFinishTimeFeature());
		FEATURE_MANAGER.registerFeature(new GreyCompletedCoursesFeature());
	} else if (page === "home") {
		FEATURE_MANAGER.registerFeature(new EffectiveBattleStatsFeature());
		FEATURE_MANAGER.registerFeature(new LiveNetworthFeature());
	} else if (page === "travel") {
		setupTravelAbroadPage().catch(logger.error);
		setupTravelHomePage().catch(logger.error);
		FEATURE_MANAGER.registerFeature(new TravelTableFeature());
		FEATURE_MANAGER.registerFeature(new TravelSyncFeature());
		FEATURE_MANAGER.registerFeature(new AbroadItemsFilterFeature());
		FEATURE_MANAGER.registerFeature(new AbroadEnergyWarningFeature());
		FEATURE_MANAGER.registerFeature(new AbroadAutoFillMaxFeature());
		FEATURE_MANAGER.registerFeature(new CleanFlightFeature());
		FEATURE_MANAGER.registerFeature(new FlyingTimeFeature());
		FEATURE_MANAGER.registerFeature(new LandingTimeFeature());
		FEATURE_MANAGER.registerFeature(new ComputerLinkFeature());
		FEATURE_MANAGER.registerFeature(new NoConfirmAbroadBuyFeature());
		FEATURE_MANAGER.registerFeature(new TravelCooldownsFeature());
		FEATURE_MANAGER.registerFeature(new TravelFillMaxFeature());
		FEATURE_MANAGER.registerFeature(new TravelItemProfitsFeature());
		FEATURE_MANAGER.registerFeature(new TravelTabTitleTimerFeature());
		FEATURE_MANAGER.registerFeature(new HideTravelInventoryFeature());
	} else if (page === "rehab") {
		FEATURE_MANAGER.registerFeature(new EfficientRehabFeature());
	} else if (page === "abroad-people") {
		FEATURE_MANAGER.registerFeature(new AbroadPeopleFilterFeature());
		FEATURE_MANAGER.registerFeature(new StatsEstimateAbroadFeature());
	} else if (page === "museum") {
		FEATURE_MANAGER.registerFeature(new MuseumAutoFillFeature());
		FEATURE_MANAGER.registerFeature(new MuseumMarketLinkFeature());
	} else if (page === "item") {
		setupItemPage();
		FEATURE_MANAGER.registerFeature(new HideTooManyItemsWarningFeature());
		FEATURE_MANAGER.registerFeature(new HighlightBloodBagsFeature());
		FEATURE_MANAGER.registerFeature(new QuickItemsFeature());
		FEATURE_MANAGER.registerFeature(new NoConfirmItemsFeature());
		FEATURE_MANAGER.registerFeature(new OpenedSupplyPackValueFeature());
		FEATURE_MANAGER.registerFeature(new AlcoholNerveFeature());
		FEATURE_MANAGER.registerFeature(new BookEffectFeature());
		FEATURE_MANAGER.registerFeature(new CanEnergyFeature());
		FEATURE_MANAGER.registerFeature(new CandyHappyFeature());
		FEATURE_MANAGER.registerFeature(new EnergyWarningFeature());
		FEATURE_MANAGER.registerFeature(new MedicalLifeFeature());
		FEATURE_MANAGER.registerFeature(new MissingPlushiesFeature());
		FEATURE_MANAGER.registerFeature(new MissingFlowersFeature());
		FEATURE_MANAGER.registerFeature(new MarketIconsFeature());
		FEATURE_MANAGER.registerFeature(new MissingBooksFeature());
		FEATURE_MANAGER.registerFeature(new CategoryValueCalculatorFeature());
	} else if (page === "auction") {
		setupAuctionHousePage().catch(logger.debug);
		FEATURE_MANAGER.registerFeature(new AuctionHouseFilterFeature());
		FEATURE_MANAGER.registerFeature(new AuctionHouseMovePaginationFeature());
	} else if (page === "bazaar") {
		setupBazaarPage().catch(logger.debug);
		FEATURE_MANAGER.registerFeature(new BazaarFillMaxFeature());
		FEATURE_MANAGER.registerFeature(new BazaarSubVendorItemsFeature());
		FEATURE_MANAGER.registerFeature(new BazaarWorthFeature());
		FEATURE_MANAGER.registerFeature(new TotalItemCostFeature());
		FEATURE_MANAGER.registerFeature(new BazaarItemHighlightFeature());
		FEATURE_MANAGER.registerFeature(new HideBazaarBannerFeature());
	} else if (page === "bounties") {
		setupBountiesPage().catch(logger.debug);
		FEATURE_MANAGER.registerFeature(new StatsEstimateBountiesFeature());
		FEATURE_MANAGER.registerFeature(new BountyFilterFeature());
	} else if (page === "city") {
		FEATURE_MANAGER.registerFeature(new CityItemsFeature());
	} else if (page === "companies") {
		setupCompanyPage();
		FEATURE_MANAGER.registerFeature(new CompanyStockFillFeature());
		FEATURE_MANAGER.registerFeature(new CompanyIDFeature());
		FEATURE_MANAGER.registerFeature(new CompanySpecialsFeature());
		FEATURE_MANAGER.registerFeature(new EmployeeEffectivenessFeature());
		FEATURE_MANAGER.registerFeature(new LastActionCompanyFeature());
		FEATURE_MANAGER.registerFeature(new EmployeeInactivityWarningFeature());
	} else if (page === "joblist") {
		setupCompanyPage();
		FEATURE_MANAGER.registerFeature(new CompanyIDFeature());
		FEATURE_MANAGER.registerFeature(new JobSpecialsFeature());
		FEATURE_MANAGER.registerFeature(new LastActionCompanyFeature());
		FEATURE_MANAGER.registerFeature(new EmployeeInactivityWarningFeature());
	} else if (page === "crimes-v1") {
		setupCrimesV1Page();
		FEATURE_MANAGER.registerFeature(new QuickCrimesFeature());
	} else if (page === "crimes-v2") {
		setupCrimesV2Page();
		FEATURE_MANAGER.registerFeature(new CrimeValueFeature());
		FEATURE_MANAGER.registerFeature(new PickpocketingFilterFeature());
		FEATURE_MANAGER.registerFeature(new HideCrimeFlavourTextFeature());
		FEATURE_MANAGER.registerFeature(new SearchForCashChanceFilterFeature());
	} else if (page === "factions") {
		setupFactionsPage().catch(logger.debug);
		FEATURE_MANAGER.registerFeature(new AbroadEnergyWarningFeature());
		FEATURE_MANAGER.registerFeature(new EnergyWarningFeature());
		FEATURE_MANAGER.registerFeature(new MedicalLifeFeature());
		FEATURE_MANAGER.registerFeature(new ArmoryWorthFeature());
		FEATURE_MANAGER.registerFeature(new ArmoryFilterFeature());
		FEATURE_MANAGER.registerFeature(new HighlightBloodBagsFeature());
		FEATURE_MANAGER.registerFeature(new HighlightOCFeature());
		FEATURE_MANAGER.registerFeature(new FactionMemberFilterFeature());
		FEATURE_MANAGER.registerFeature(new MemberInfoFeature());
		FEATURE_MANAGER.registerFeature(new FactionStakeoutsFeature());
		FEATURE_MANAGER.registerFeature(new FactionQuickItemsFeature());
		FEATURE_MANAGER.registerFeature(new FoldFactionInfoboxFeature());
		FEATURE_MANAGER.registerFeature(new ClickableBalancesFeature());
		FEATURE_MANAGER.registerFeature(new BalanceWarningFeature());
		FEATURE_MANAGER.registerFeature(new FactionIDFeature());
		FEATURE_MANAGER.registerFeature(new CSVChallengeContributionsFeature());
		FEATURE_MANAGER.registerFeature(new MemberRankFeature());
		FEATURE_MANAGER.registerFeature(new HighlightOwnFactionRowFeature());
		FEATURE_MANAGER.registerFeature(new FullFactionInfoboxFeature());
		FEATURE_MANAGER.registerFeature(new FFScouterFactionFeature());
		FEATURE_MANAGER.registerFeature(new LastActionFactionFeature());
		FEATURE_MANAGER.registerFeature(new FactionWarOnlineCountsFeature());
		FEATURE_MANAGER.registerFeature(new OCAvailablePlayersFeature());
		FEATURE_MANAGER.registerFeature(new OCLastActionFeature());
		FEATURE_MANAGER.registerFeature(new OpenOCFeature());
		FEATURE_MANAGER.registerFeature(new OCNNBFeature());
		FEATURE_MANAGER.registerFeature(new OCTimesFeature());
		FEATURE_MANAGER.registerFeature(new OC2FilterFeature());
		FEATURE_MANAGER.registerFeature(new RecommendedNNBFeature());
		FEATURE_MANAGER.registerFeature(new MemberInactivityWarningFeature());
		FEATURE_MANAGER.registerFeature(new RankedWarFilterFeature());
		FEATURE_MANAGER.registerFeature(new StatsEstimateFactionMembersFeature());
		FEATURE_MANAGER.registerFeature(new StatsEstimateFactionRankedWarsFeature());
		FEATURE_MANAGER.registerFeature(new StatsEstimateFactionWarsFeature());
		FEATURE_MANAGER.registerFeature(new ShowFactionSpyFeature());
		FEATURE_MANAGER.registerFeature(new UpgradeRequiredRespectFeature());
		FEATURE_MANAGER.registerFeature(new UserAliasUserlistFeature());
		FEATURE_MANAGER.registerFeature(new WarFinishTimesFeature());
		FEATURE_MANAGER.registerFeature(new WarnCrimeFeature());
		FEATURE_MANAGER.registerFeature(new TotalChallengeContributionsFeature());
		FEATURE_MANAGER.registerFeature(new OCWeightsFeature());
		FEATURE_MANAGER.registerFeature(new OCSubmitScenariosFeature());
	} else if (page === "forums") {
		FEATURE_MANAGER.registerFeature(new AddDebugInfoFeature());
		FEATURE_MANAGER.registerFeature(new ForumMenuFeature());
		FEATURE_MANAGER.registerFeature(new ForumWarningFeature());
		FEATURE_MANAGER.registerFeature(new OnlyNewFeedFeature());
	} else if (page === "gym") {
		setupGymPage().catch(logger.debug);
		FEATURE_MANAGER.registerFeature(new GymDisableStatsFeature());
		FEATURE_MANAGER.registerFeature(new GymGraphFeature());
		FEATURE_MANAGER.registerFeature(new GymProgressFeature());
		FEATURE_MANAGER.registerFeature(new GymSteadfastFeature());
		FEATURE_MANAGER.registerFeature(new GymGainEstimateFeature());
		FEATURE_MANAGER.registerFeature(new GymTitlesFeature());
		FEATURE_MANAGER.registerFeature(new GymSwitchFeature());
		FEATURE_MANAGER.registerFeature(new SpecialistGymsFeature());
	} else if (page === "hospital") {
		setupHospitalPage();
		FEATURE_MANAGER.registerFeature(new HospitalFilterFeature());
		FEATURE_MANAGER.registerFeature(new UserAliasUserlistFeature());
	} else if (page === "itemmarket") {
		setupItemMarketPage().catch(logger.debug);
		FEATURE_MANAGER.registerFeature(new HighlightCheapItemsFeature());
		FEATURE_MANAGER.registerFeature(new ItemMarketFillMaxFeature());
		FEATURE_MANAGER.registerFeature(new ItemMarketLeftBarFeature());
		FEATURE_MANAGER.registerFeature(new BazaarMarketFeature());
	} else if (page === "jail") {
		setupJailPage();
		FEATURE_MANAGER.registerFeature(new JailFilterFeature());
		FEATURE_MANAGER.registerFeature(new UserAliasUserlistFeature());
	} else if (page === "lottery") {
		FEATURE_MANAGER.registerFeature(new LotteryChanceFeature());
	} else if (page === "missions") {
		setupMissionsPage();
		FEATURE_MANAGER.registerFeature(new MissionHintsFeature());
		FEATURE_MANAGER.registerFeature(new MissionRewardsFeature());
	} else if (page === "events") {
		FEATURE_MANAGER.registerFeature(new EventWorthFeature());
	} else if (page === "enemies") {
		FEATURE_MANAGER.registerFeature(new StatsEstimateEnemiesFeature());
		FEATURE_MANAGER.registerFeature(new EnemyFilterFeature());
	} else if (page === "friends") {
		FEATURE_MANAGER.registerFeature(new FriendFilterFeature());
	} else if (page === "trade") {
		setupTradePage();
		FEATURE_MANAGER.registerFeature(new NoConfirmTradeFeature());
		FEATURE_MANAGER.registerFeature(new TradeOpenChatFeature());
		FEATURE_MANAGER.registerFeature(new TradeValuesFeature());
	} else if (page === "userlist") {
		setupUserlistPage();
		FEATURE_MANAGER.registerFeature(new UserlistFilterFeature());
		FEATURE_MANAGER.registerFeature(new StatsEstimateUserlistFeature());
		FEATURE_MANAGER.registerFeature(new UserAliasUserlistFeature());
	} else if (page === "profiles") {
		FEATURE_MANAGER.registerFeature(new StatsEstimateProfileFeature());
		FEATURE_MANAGER.registerFeature(new CreatorsFeature());
		FEATURE_MANAGER.registerFeature(new AgeToWordsFeature());
		FEATURE_MANAGER.registerFeature(new ProfileIDFeature());
		FEATURE_MANAGER.registerFeature(new ProfileNotesFeature());
		FEATURE_MANAGER.registerFeature(new FriendlyFireFeature());
		FEATURE_MANAGER.registerFeature(new DisableAllyAttacksFeature());
		FEATURE_MANAGER.registerFeature(new FFScouterProfileFeature());
		FEATURE_MANAGER.registerFeature(new ProfileBoxFeature());
		FEATURE_MANAGER.registerFeature(new StatusIndicatorFeature());
		FEATURE_MANAGER.registerFeature(new UserAliasProfileFeature());
	} else if (page === "attack") {
		setupAttackLoaderPage();
		FEATURE_MANAGER.registerFeature(new StatsEstimateAttacksFeature());
		FEATURE_MANAGER.registerFeature(new HideAttackButtonsFeature());
		FEATURE_MANAGER.registerFeature(new AttackTimeoutWarningFeature());
		FEATURE_MANAGER.registerFeature(new DisableAllyAttacksLoaderFeature());
		FEATURE_MANAGER.registerFeature(new PreventJoinAttacksFeature());
		FEATURE_MANAGER.registerFeature(new FairAttackFeature());
		FEATURE_MANAGER.registerFeature(new FFScouterAttackFeature());
		FEATURE_MANAGER.registerFeature(new PageTitleFeature());
		FEATURE_MANAGER.registerFeature(new WeaponExperienceFeature());
	} else if (page === "attacklog") {
		FEATURE_MANAGER.registerFeature(new WeaponBonusInformationFeature());
	} else if (page === "casino") {
		FEATURE_MANAGER.registerFeature(new HideCasinoGamesFeature());
	} else if (page === "stocks") {
		FEATURE_MANAGER.registerFeature(new HideStocksFeature());
		FEATURE_MANAGER.registerFeature(new StockAcronymsFeature());
		FEATURE_MANAGER.registerFeature(new StocksFilterFeature());
		FEATURE_MANAGER.registerFeature(new TotalPortfolioValueFeature());
		FEATURE_MANAGER.registerFeature(new StocksMoneyInputFeature());
		FEATURE_MANAGER.registerFeature(new CostToNextStockFeature());
		FEATURE_MANAGER.registerFeature(new StockDividendNoConfirmFeature());
	} else if (page === "personalstats") {
		FEATURE_MANAGER.registerFeature(new AveragePersonalStatFeature());
	} else if (page === "racing") {
		setupRacingPage();
		FEATURE_MANAGER.registerFeature(new CarWinPercentageFeature());
		FEATURE_MANAGER.registerFeature(new RacingFilterFeature());
		FEATURE_MANAGER.registerFeature(new RacingUpgradesFeature());
		FEATURE_MANAGER.registerFeature(new RaceCarSelectorFeature());
	} else if (page === "chainreport") {
		FEATURE_MANAGER.registerFeature(new CSVChainReportFeature());
		FEATURE_MANAGER.registerFeature(new ChainReportHighlightFeature());
	} else if (page === "raidreport") {
		FEATURE_MANAGER.registerFeature(new CSVRaidReportFeature());
		FEATURE_MANAGER.registerFeature(new WarReportHighlightFeature());
	} else if (page === "rankreport") {
		FEATURE_MANAGER.registerFeature(new CSVRankedWarReportFeature());
		FEATURE_MANAGER.registerFeature(new RankedWarValueFeature());
		FEATURE_MANAGER.registerFeature(new WarReportHighlightFeature());
	} else if (page === "warreport") {
		FEATURE_MANAGER.registerFeature(new CSVWarReportFeature());
		FEATURE_MANAGER.registerFeature(new WarReportHighlightFeature());
	} else if (page === "highlow") {
		FEATURE_MANAGER.registerFeature(new HighLowHelperFeature());
	} else if (page === "holdem" || page === "poker-fullscreen") {
		FEATURE_MANAGER.registerFeature(new PokerProfileLinksFeature());
	} else if (page === "blackjack") {
		FEATURE_MANAGER.registerFeature(new BlackjackStrategyFeature());
	} else if (page === "points-market") {
		FEATURE_MANAGER.registerFeature(new NoConfirmPointsMarketFeature());
	} else if (page === "properties") {
		setupPropertiesPage();
		FEATURE_MANAGER.registerFeature(new PropertyValuesFeature());
		FEATURE_MANAGER.registerFeature(new PropertyHappinessFeature());
		FEATURE_MANAGER.registerFeature(new NoConfirmPropertiesFeature());
		FEATURE_MANAGER.registerFeature(new PropertiesFilterFeature());
		FEATURE_MANAGER.registerFeature(new LeasePriceRecommendationFeature());
	} else if (page === "preferences") {
		FEATURE_MANAGER.registerFeature(new PreferenceSettingsFeature());
	} else if (page === "targets") {
		FEATURE_MANAGER.registerFeature(new StatsEstimateTargetsFeature());
		FEATURE_MANAGER.registerFeature(new TargetFilterFeature());
	} else if (page === "hof") {
		FEATURE_MANAGER.registerFeature(new StatsEstimateHOFFeature());
	} else if (page === "messages") {
		FEATURE_MANAGER.registerFeature(new CreatorMessagesFeature());
	} else if (page === "hunting") {
		FEATURE_MANAGER.registerFeature(new FastHuntingFeature());
	} else if (page === "elimination") {
		setupEliminationPage();
		FEATURE_MANAGER.registerFeature(new EliminationFilterFeature());
	}

	if (isPageWithDrugItems(page)) {
		FEATURE_MANAGER.registerFeature(new DrugDetailsFeature());
	}
	if (isPageWithItemValues(page)) {
		FEATURE_MANAGER.registerFeature(new ItemValuesFeature());
	}
	if (isCasinoStatisticsPage(page)) {
		FEATURE_MANAGER.registerFeature(new CasinoNetTotalFeature());
	}
	if (["shops", "bigalgunshop"].includes(page)) {
		FEATURE_MANAGER.registerFeature(new ShopFiltersFeature());
		FEATURE_MANAGER.registerFeature(new ShopProfitsFeature());
		FEATURE_MANAGER.registerFeature(new ShopsFillMaxFeature());
	}
	if (["shops", "bigalgunshop", "pawnshop"].includes(page)) {
		FEATURE_MANAGER.registerFeature(new ShopValuesFeature());
	}
}

function isCasinoStatisticsPage(page: string) {
	return [
		"slotsstats",
		"highlowstats",
		"roulettestatistics",
		"kenostatistics",
		"bookie",
		"russianroulettestatistics",
		"crapsstats",
		"holdemstats",
		"blackjackstatistics",
	].includes(page);
}

function isPageWithDrugItems(page: string) {
	return ["bazaar", "displaycase", "factions", "itemmarket", "item", "travel"].includes(page);
}

function isPageWithItemValues(page: string) {
	return ["bazaar", "displaycase", "factions", "item", "itemuseparcel", "trade"].includes(page);
}

function isRecaptcha(page: string) {
	return page === "recaptcha";
}
