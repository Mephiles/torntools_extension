import { ttStorage } from "@common/utilities/context.ts";
import { initializeDatabase, storageListeners } from "@common/utilities/storage/database.ts";
import type { DatabaseAttackHistory, DatabaseFactionStakeouts, DatabaseSettings, DatabaseStakeouts } from "@common/utilities/storage/database.ts";
import { writable } from "svelte/store";

let storesInitialized = $state(false);
export const settingsStore = writable<DatabaseSettings>();
export const attackHistoryStore = writable<DatabaseAttackHistory>();
export const stakeoutsStore = writable<DatabaseStakeouts>();
export const factionStakeoutsStore = writable<DatabaseFactionStakeouts>();

export async function initializeDatabaseStore() {
	if (storesInitialized) return;

	loadDatabaseStores().then(() => (storesInitialized = true));

	storageListeners.settings.push((_oldData, newData) => {
		settingsStore.set(newData);
	});
	storageListeners.attackHistory.push((_oldData, newData) => {
		attackHistoryStore.set(newData);
	});
	storageListeners.stakeouts.push((_oldData, newData) => {
		stakeoutsStore.set(newData);
	});
	storageListeners.factionStakeouts.push((_oldData, newData) => {
		factionStakeoutsStore.set(newData);
	});
}

async function loadDatabaseStores() {
	await initializeDatabase();

	const [settings, attackHistory, stakeouts, factionStakeouts] = await ttStorage.get(["settings", "attackHistory", "stakeouts", "factionStakeouts"] as const);

	settingsStore.set(settings);
	attackHistoryStore.set(attackHistory);
	stakeoutsStore.set(stakeouts);
	factionStakeoutsStore.set(factionStakeouts);
}

export function isStoresInitialized() {
	return storesInitialized;
}
