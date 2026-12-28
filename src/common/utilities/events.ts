import type { TornInternalBazaarItems } from "@common/pages/bazaar-page.ts";
import type { CRIMES2 } from "@common/pages/crimes2-page.ts";
import type { PropertiesRoute } from "@common/pages/properties-page.ts";
import type { AbroadItem } from "@common/pages/travel-abroad-page.ts";
import { EVENT_HANDLER } from "@common/utilities/context.ts";
import type { FactionInformation } from "@common/utilities/information/faction-mapping-information.ts";
import type { TravelCountry, TravelType } from "@common/utilities/torn.ts";
import { isTabFocused } from "@common/utilities/utilities.ts";
import type { UserPersonalStatsFull } from "tornapi-typescript";

export enum EVENT_CHANNELS {
	CHAT_MESSAGE = "chat-message",
	CHAT_NEW = "chat-box-new",
	CHAT_OPENED = "chat-box-opened",
	CHAT_PEOPLE_MENU_OPENED = "chat-people-menu-opened",
	CHAT_SETTINGS_MENU_OPENED = "chat-settings-menu-opened",
	CHAT_REFRESHED = "chat-refreshed",
	CHAT_RECONNECTED = "chat-reconnected",
	CHAT_CLOSED = "chat-closed",
	CHAT__RECONNECTED_TEXTAREA = "CHAT__RECONNECTED_TEXTAREA",
	COMPANY_EMPLOYEES_PAGE = "company-employees-page",
	COMPANY_STOCK_PAGE = "company-stock-page",
	FACTION_ARMORY_TAB = "faction-armory-tab",
	FACTION_CRIMES = "faction-crimes",
	FACTION_CRIMES2 = "faction-crimes2",
	FACTION_CRIMES2_TAB = "faction-crimes2-tab",
	FACTION_CRIMES2_REFRESH = "faction-crimes2-refresh",
	FACTION_GIVE_TO_USER_PAGE = "faction-give-to-user-page",
	FACTION_UPGRADE_INFO = "faction-upgrade-info",
	FACTION_INFO = "faction-info",
	FACTION_MAIN = "faction-main",
	FACTION_NATIVE_FILTER = "faction-filter_native",
	FACTION_NATIVE_SORT = "faction-sort_native",
	FACTION_NATIVE_ICON_UPDATE = "faction-icon_update_native",
	FF_SCOUTER_GAUGE = "ff-scouter-gauge",
	FF_SCOUTER_FACTION_LIST = "ff-scouter-faction-list",
	ITEM_AMOUNT = "item-amount",
	ITEM_EQUIPPED = "item-equipped",
	ITEM_ITEMS_LOADED = "item-items-loaded",
	ITEM_SWITCH_TAB = "item-switch-tab",
	HOSPITAL_SWITCH_PAGE = "hospital-switch-page",
	JAIL_SWITCH_PAGE = "jail-switch-page",
	USERLIST_SWITCH_PAGE = "userlist-switch-page",
	TRAVEL_HOME__SELECT_COUNTRY = "TRAVEL_HOME__SELECT_COUNTRY",
	TRAVEL_HOME__SELECT_TYPE = "TRAVEL_HOME__SELECT_TYPE",
	TRAVEL_ABROAD__SHOP_LOAD = "TRAVEL_ABROAD__SHOP_LOAD",
	TRAVEL_ABROAD__SHOP_REFRESH = "TRAVEL_ABROAD__SHOP_REFRESH",
	TRAVEL_ABROAD__ITEM_BOUGHT = "TRAVEL_ABROAD__ITEM_BOUGHT",
	FEATURE_ENABLED = "feature-enabled",
	FEATURE_RELOADED = "feature-reloaded",
	STATE_CHANGED = "state-changed",
	SHOP__LOAD = "SHOP__LOAD",
	GYM_LOAD = "gym-load",
	GYM_TRAIN = "gym-train",
	GYM__CHANGE_GYM = "GYM__CHANGE_GYM",
	CRIMES_LOADED = "crimes-loaded",
	CRIMES_CRIME = "crimes-crime",
	CRIMES2_HOME_LOADED = "crimes2-home-loaded",
	CRIMES2_CRIME_LOADED = "crimes2-crime-loaded",
	MISSION_LOAD = "mission-load",
	MISSION_REWARDS = "mission-rewards",
	TRADE = "trade",
	PROFILE_FETCHED = "profile-fetched",
	FILTER_APPLIED = "filter-applied",
	STATS_ESTIMATED = "stats-estimated",
	SWITCH_PAGE = "switch-page",
	AUCTION_SWITCH_TYPE = "auction-switch-type",
	ITEMMARKET_CATEGORY_ITEMS = "itemmarket-category-items",
	ITEMMARKET_CATEGORY_ITEMS_UPDATE = "itemmarket-category-items-update",
	ITEMMARKET_ITEMS = "itemmarket-items",
	ITEMMARKET_ITEMS_UPDATE = "itemmarket-items-update",
	ITEMMARKET_ITEM_DETAILS = "itemmarket-item-details",
	WINDOW__FOCUS = "WINDOW__FOCUS",
	PROPERTIES__ROUTE = "PROPERTIES__ROUTE",
	PROPERTIES__ROUTE_PAGE = "PROPERTIES__ROUTE_PAGE",
	EFFICIENT_REHAB = "EFFICIENT_REHAB",
	EFFICIENT_REHAB__INJECTED = "EFFICIENT_REHAB__INJECTED",
	CITY_ITEMS_MAP__SET_ITEMS = "CITY_ITEMS_MAP__SET_ITEMS",
	CITY_ITEMS_MAP__REQUEST_MODEL_ITEMS = "CITY_ITEMS_MAP__REQUEST_MODEL_ITEMS",
	CITY_ITEMS_MAP__MODEL_ITEMS = "CITY_ITEMS_MAP__MODEL_ITEMS",
	CITY_ITEMS_MAP__CLEAR = "CITY_ITEMS_MAP__CLEAR",
	RACING__CUSTOM_RACES__LIST = "RACING__CUSTOM_RACES__LIST",
	RACING__SELECT_CAR_CUSTOM = "RACING__SELECT_CAR_CUSTOM",
	RACING__SELECT_CAR_CUSTOM_CREATED = "RACING__SELECT_CAR_CUSTOM_CREATED",
	RACING__CHANGE_CAR = "RACING__CHANGE_CAR",
	ELIMINATION__MAIN = "ELIMINATION__MAIN",
	ELIMINATION__TEAM = "ELIMINATION__TEAM",
	ELIMINATION__TEAM_DATA = "ELIMINATION__TEAM_DATA",
	ELIMINATION__TEAM_TABLE_CHANGE = "ELIMINATION__TEAM_TABLE_CHANGE",
	BAZAAR__LOAD_ITEMS = "BAZAAR__LOAD_ITEMS",
	BAZAAR__INFINITE_SCROLL = "BAZAAR__INFINITE_SCROLL",
	GLOBAL__FACTION_MAPPING = "GLOBAL__FACTION_MAPPING",
}

export interface EventPayloads {
	[EVENT_CHANNELS.CHAT_MESSAGE]: { message: HTMLElement };
	[EVENT_CHANNELS.CHAT_NEW]: never;
	[EVENT_CHANNELS.CHAT_OPENED]: { chat: HTMLElement };
	[EVENT_CHANNELS.CHAT_PEOPLE_MENU_OPENED]: { peopleMenu: HTMLElement };
	[EVENT_CHANNELS.CHAT_SETTINGS_MENU_OPENED]: { settingsPanel: HTMLElement };
	[EVENT_CHANNELS.CHAT_REFRESHED]: { chat: Element };
	[EVENT_CHANNELS.CHAT_RECONNECTED]: never;
	[EVENT_CHANNELS.CHAT_CLOSED]: never;
	[EVENT_CHANNELS.CHAT__RECONNECTED_TEXTAREA]: { chat: HTMLElement };
	[EVENT_CHANNELS.COMPANY_EMPLOYEES_PAGE]: never;
	[EVENT_CHANNELS.COMPANY_STOCK_PAGE]: never;
	[EVENT_CHANNELS.FACTION_ARMORY_TAB]: { section: string };
	[EVENT_CHANNELS.FACTION_CRIMES]: never;
	[EVENT_CHANNELS.FACTION_CRIMES2]: never;
	[EVENT_CHANNELS.FACTION_CRIMES2_REFRESH]: never;
	[EVENT_CHANNELS.FACTION_GIVE_TO_USER_PAGE]: never;
	[EVENT_CHANNELS.FACTION_UPGRADE_INFO]: never;
	[EVENT_CHANNELS.FACTION_INFO]: never;
	[EVENT_CHANNELS.FACTION_MAIN]: never;
	[EVENT_CHANNELS.FACTION_NATIVE_SORT]: never;
	[EVENT_CHANNELS.FACTION_NATIVE_ICON_UPDATE]: never;
	[EVENT_CHANNELS.FF_SCOUTER_GAUGE]: never;
	[EVENT_CHANNELS.FF_SCOUTER_FACTION_LIST]: never;
	[EVENT_CHANNELS.ITEM_AMOUNT]: { item: number; amount: number; reason: string; loaned?: boolean };
	[EVENT_CHANNELS.ITEM_EQUIPPED]: { equip: boolean; item: number };
	[EVENT_CHANNELS.ITEM_ITEMS_LOADED]: { tab: HTMLElement; initial: boolean };
	[EVENT_CHANNELS.ITEM_SWITCH_TAB]: { tab: string };
	[EVENT_CHANNELS.HOSPITAL_SWITCH_PAGE]: never;
	[EVENT_CHANNELS.JAIL_SWITCH_PAGE]: never;
	[EVENT_CHANNELS.USERLIST_SWITCH_PAGE]: never;
	[EVENT_CHANNELS.TRAVEL_HOME__SELECT_TYPE]: { type: TravelType };
	[EVENT_CHANNELS.TRAVEL_HOME__SELECT_COUNTRY]: { country: TravelCountry };
	[EVENT_CHANNELS.TRAVEL_ABROAD__SHOP_LOAD]: { country: string; items: AbroadItem[] };
	[EVENT_CHANNELS.TRAVEL_ABROAD__SHOP_REFRESH]: never;
	[EVENT_CHANNELS.TRAVEL_ABROAD__ITEM_BOUGHT]: { item: number; amount: number };
	[EVENT_CHANNELS.TRADE]: { step: string; active: boolean };
	[EVENT_CHANNELS.FEATURE_ENABLED]: { name: string };
	[EVENT_CHANNELS.FEATURE_RELOADED]: { name: string };
	[EVENT_CHANNELS.STATE_CHANGED]: { oldState: string | null; newState: string | undefined };
	[EVENT_CHANNELS.SHOP__LOAD]: never;
	[EVENT_CHANNELS.GYM_LOAD]: { stats: Record<string, number> };
	[EVENT_CHANNELS.GYM_TRAIN]: { stats: Record<string, number> };
	[EVENT_CHANNELS.GYM__CHANGE_GYM]: { gymId: number };
	[EVENT_CHANNELS.CRIMES_LOADED]: never;
	[EVENT_CHANNELS.CRIMES_CRIME]: never;
	[EVENT_CHANNELS.CRIMES2_HOME_LOADED]: never;
	[EVENT_CHANNELS.CRIMES2_CRIME_LOADED]: {
		crime: (typeof CRIMES2)[keyof typeof CRIMES2];
		crimeRoot: Element;
		page: string;
		url: string;
		json: any;
	};
	[EVENT_CHANNELS.MISSION_LOAD]: never;
	[EVENT_CHANNELS.MISSION_REWARDS]: never;
	[EVENT_CHANNELS.PROFILE_FETCHED]: { data: UserPersonalStatsFull };
	[EVENT_CHANNELS.FILTER_APPLIED]: { filter: string };
	[EVENT_CHANNELS.STATS_ESTIMATED]: { row: HTMLElement; estimate?: string };
	[EVENT_CHANNELS.AUCTION_SWITCH_TYPE]: { type: string };
	[EVENT_CHANNELS.FACTION_CRIMES2_TAB]: { tabName: string };
	[EVENT_CHANNELS.FACTION_NATIVE_FILTER]: { hasResults: boolean };
	[EVENT_CHANNELS.ITEMMARKET_CATEGORY_ITEMS]: { list: Element };
	[EVENT_CHANNELS.SWITCH_PAGE]: never;
	[EVENT_CHANNELS.ITEMMARKET_ITEM_DETAILS]: { item: number; element: Element };
	[EVENT_CHANNELS.ITEMMARKET_CATEGORY_ITEMS_UPDATE]: { item: Element };
	[EVENT_CHANNELS.ITEMMARKET_ITEMS_UPDATE]: { item: number; list: Element };
	[EVENT_CHANNELS.ITEMMARKET_ITEMS]: { item: number; list: Element };
	[EVENT_CHANNELS.WINDOW__FOCUS]: never;
	[EVENT_CHANNELS.PROPERTIES__ROUTE]: { route: PropertiesRoute };
	[EVENT_CHANNELS.PROPERTIES__ROUTE_PAGE]: { route: PropertiesRoute };
	[EVENT_CHANNELS.EFFICIENT_REHAB]: { ticks: number };
	[EVENT_CHANNELS.EFFICIENT_REHAB__INJECTED]: never;
	[EVENT_CHANNELS.CITY_ITEMS_MAP__SET_ITEMS]: { entries: unknown[] };
	[EVENT_CHANNELS.CITY_ITEMS_MAP__REQUEST_MODEL_ITEMS]: never;
	[EVENT_CHANNELS.CITY_ITEMS_MAP__MODEL_ITEMS]: { items: unknown[] };
	[EVENT_CHANNELS.CITY_ITEMS_MAP__CLEAR]: never;
	[EVENT_CHANNELS.RACING__CUSTOM_RACES__LIST]: never;
	[EVENT_CHANNELS.RACING__SELECT_CAR_CUSTOM]: { id: number };
	[EVENT_CHANNELS.RACING__SELECT_CAR_CUSTOM_CREATED]: { trackId: number };
	[EVENT_CHANNELS.RACING__CHANGE_CAR]: never;
	[EVENT_CHANNELS.ELIMINATION__MAIN]: never;
	[EVENT_CHANNELS.ELIMINATION__TEAM]: never;
	[EVENT_CHANNELS.ELIMINATION__TEAM_DATA]: { page: number };
	[EVENT_CHANNELS.ELIMINATION__TEAM_TABLE_CHANGE]: never;
	[EVENT_CHANNELS.BAZAAR__LOAD_ITEMS]: { data: TornInternalBazaarItems };
	[EVENT_CHANNELS.BAZAAR__INFINITE_SCROLL]: never;
	[EVENT_CHANNELS.GLOBAL__FACTION_MAPPING]: { userId: number; information: FactionInformation };
}

export type CustomEventListener<T extends keyof EventPayloads> = ((payload: EventPayloads[T]) => void) | ((payload: EventPayloads[T]) => Promise<void>);

const ANTI_SCRAPE_EVENTS = [
	EVENT_CHANNELS.TRAVEL_ABROAD__SHOP_LOAD,
	EVENT_CHANNELS.CHAT_MESSAGE,
	EVENT_CHANNELS.CHAT_OPENED,
	EVENT_CHANNELS.CHAT_CLOSED,
	EVENT_CHANNELS.CHAT_REFRESHED,
	EVENT_CHANNELS.CHAT_RECONNECTED,
	EVENT_CHANNELS.CHAT__RECONNECTED_TEXTAREA,
	EVENT_CHANNELS.ITEMMARKET_CATEGORY_ITEMS,
	EVENT_CHANNELS.ITEMMARKET_CATEGORY_ITEMS_UPDATE,
	EVENT_CHANNELS.ITEMMARKET_ITEMS,
	EVENT_CHANNELS.ITEMMARKET_ITEMS_UPDATE,
];

export function triggerCustomListener<T extends keyof EventPayloads>(channel: T, payload?: EventPayloads[T]): void {
	if (ANTI_SCRAPE_EVENTS.includes(channel) && !isTabFocused()) return;

	EVENT_HANDLER.triggerEvent(channel, payload);
}

export function addCustomListener<T extends keyof EventPayloads>(channel: T, listener: CustomEventListener<T>): void {
	EVENT_HANDLER.registerListener(channel, listener);
}

export interface EventHandler {
	triggerEvent<T extends keyof EventPayloads>(channel: T, payload?: EventPayloads[T]): void;
	registerListener<T extends keyof EventPayloads>(channel: T, listener: CustomEventListener<T>): void;
	triggerEventCrossWorld<T extends keyof EventPayloads>(target: EventTarget, channel: T, payload?: EventPayloads[T]): void;
	registerListenerCrossWorld<T extends keyof EventPayloads>(target: EventTarget, channel: T, listener: CustomEventListener<T>): void;
}
