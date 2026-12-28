import { ttStorage } from "@common/utilities/context.ts";
import { initializeDatabase, storageListeners } from "@common/utilities/storage/database.ts";
import type {
	DatabaseApi,
	DatabaseCompanydata,
	DatabaseFactiondata,
	DatabaseNpcs,
	DatabaseSettings,
	DatabaseStockdata,
	DatabaseTorndata,
	DatabaseUserdata,
} from "@common/utilities/storage/database.ts";
import { writable } from "svelte/store";

let storesInitialized = $state(false);
export const settingsStore = writable<DatabaseSettings>();
export const apiStore = writable<DatabaseApi>();
export const userdataStore = writable<DatabaseUserdata>();
export const torndataStore = writable<DatabaseTorndata>();
export const stockdataStore = writable<DatabaseStockdata>();
export const factiondataStore = writable<DatabaseFactiondata>();
export const companydataStore = writable<DatabaseCompanydata>();
export const npcsStore = writable<DatabaseNpcs>();

export function initializeDatabaseStore() {
	if (storesInitialized) return;

	loadDatabaseStores().then(() => (storesInitialized = true));

	storageListeners.settings.push((_oldSettings, newSettings) => settingsStore.set(newSettings));
	storageListeners.api.push((_oldApi, newApi) => apiStore.set(newApi));
	storageListeners.userdata.push((_oldUserdata, newUserdata) => userdataStore.set(newUserdata));
	storageListeners.torndata.push((_oldTorndata, newTorndata) => torndataStore.set(newTorndata));
	storageListeners.stockdata.push((_oldStockdata, newStockdata) => stockdataStore.set(newStockdata));
	storageListeners.factiondata.push((_oldFactiondata, newFactiondata) => factiondataStore.set(newFactiondata));
	storageListeners.companydata.push((_oldCompanydata, newCompanydata) => companydataStore.set(newCompanydata));
	storageListeners.npcs.push((_oldNpcs, newNpcs) => npcsStore.set(newNpcs));
}

async function loadDatabaseStores() {
	await initializeDatabase();

	const [settings, api, userdata, torndata, stockdata, factiondata, companydata, npcs] = await ttStorage.get([
		"settings",
		"api",
		"userdata",
		"torndata",
		"stockdata",
		"factiondata",
		"companydata",
		"npcs",
	] as const);

	settingsStore.set(settings);
	apiStore.set(api);
	userdataStore.set(userdata);
	torndataStore.set(torndata);
	stockdataStore.set(stockdata);
	factiondataStore.set(factiondata);
	companydataStore.set(companydata);
	npcsStore.set(npcs);
}

export function isStoresInitialized() {
	return storesInitialized;
}
