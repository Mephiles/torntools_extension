import { CUSTOM_API_ERROR } from "@common/utilities/connections/api-fetcher.ts";
import { isExpectedTornApiError, isTemporaryTornApiError, isTornApiError } from "@common/utilities/connections/api.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { api, companydata, factiondata, initializeDatabase, stockdata, torndata } from "@common/utilities/storage/database.ts";
import { hasTimePassed, TO_MILLIS } from "@common/utilities/utilities.ts";
import { updateCompanydata } from "@extension/entrypoints/background/updates/companydata.ts";
import { updateFactionStakeouts } from "@extension/entrypoints/background/updates/faction-stakeouts.ts";
import { updateFactiondata } from "@extension/entrypoints/background/updates/factiondata.ts";
import { updateNPCs } from "@extension/entrypoints/background/updates/npcs.ts";
import { updateStakeouts } from "@extension/entrypoints/background/updates/stakeouts.ts";
import { updateStocks } from "@extension/entrypoints/background/updates/stockdata.ts";
import { getTorndataUpdateMode, updateTorndata } from "@extension/entrypoints/background/updates/torndata.ts";
import { updateUserdata } from "@extension/entrypoints/background/updates/userdata.ts";

let lockTimedUpdates = false;

export async function timedUpdates() {
	if (lockTimedUpdates) return;

	lockTimedUpdates = true;

	const updatePromises: Promise<unknown>[] = [];
	try {
		await initializeDatabase();

		if (api.torn.key) {
			updatePromises.push(
				updateUserdata()
					.then(({ updated, types, selections }) => {
						if (updated) logger.info(`Updated ${(types ?? []).join("+")} userdata.`, selections);
						else logger.info("Skipped this userdata update.");
					})
					.catch((error) => logError("updating userdata", error)),
				updateStakeouts()
					.then(({ updated, success, failed }) => {
						if (updated) {
							if (success || failed) logger.info("Updated stakeouts.", { success, failed });
							else logger.info("No stakeouts to update.");
						} else logger.info("Skipped this stakeout update.");
					})
					.catch((error) => logError("updating stakeouts", error)),
				updateFactionStakeouts()
					.then(({ updated, success, failed }) => {
						if (updated) {
							if (success || failed) logger.info("Updated faction stakeouts.", { success, failed });
							else logger.info("No faction stakeouts to update.");
						} else logger.info("Skipped this faction stakeout update.");
					})
					.catch((error) => logError("updating faction stakeouts", error)),
			);

			if (getTorndataUpdateMode(torndata) !== "none") {
				// Update once every torn day, and retry the stats once Torn's daily cron has finished.
				updatePromises.push(
					updateTorndata()
						.then((mode) => {
							if (mode === "partial") logger.info("Updated torndata, except for the stats (Torn hasn't updated them yet).");
							else if (mode === "stats-only") logger.info("Updated torndata stats.");
							else logger.info("Updated torndata.");
						})
						.catch((error) => logError("updating torndata", error)),
				);
			}

			if (!stockdata?.date || hasTimePassed(stockdata.date, TO_MILLIS.MINUTES * 5)) {
				updatePromises.push(
					updateStocks()
						.then(() => logger.info("Updated stocks."))
						.catch((error) => logError("updating stocks", error)),
				);
			}

			if (!factiondata || !("date" in factiondata) || hasTimePassed(factiondata.date, TO_MILLIS.MINUTES * 15))
				updatePromises.push(
					updateFactiondata()
						.then(() => logger.info("Updated factiondata."))
						.catch((error) => logError("updating factiondata", error)),
				);

			if (!companydata || !("date" in companydata) || hasTimePassed(companydata.date, TO_MILLIS.MINUTES * 15))
				updatePromises.push(
					updateCompanydata()
						.then(() => logger.info("Updated companydata."))
						.catch((error) => logError("updating companydata", error)),
				);
		}

		updatePromises.push(
			updateNPCs()
				.then(({ updated, alerts }) => {
					if (updated) logger.info("Updated npcs.");
					if (alerts) logger.info(`Sent out ${alerts} npc alerts.`);
				})
				.catch((error) => logError("updating npcs", error)),
			verifyTime().catch((error) => logError("Failed to verify your time to be synced.", error)),
		);

		await Promise.all(updatePromises);
	} finally {
		lockTimedUpdates = false;
	}

	function logError(message: any, error: any) {
		if (error.code === CUSTOM_API_ERROR.NO_PERMISSION) {
			logger.to("local").warn(`You disabled our permission to call the API!`);
		} else if (error.code === CUSTOM_API_ERROR.NO_NETWORK) {
			logger.to("local").warn(`Error due to no internet while ${message}.`);
		} else if (error.code === CUSTOM_API_ERROR.CANCELLED) {
			logger.to("local").warn(`Error due to requests taking too long while ${message}.`);
		} else if (error.maintenance) {
			logger.to("local").info(`Torn is currently under maintenance while ${message}.`, error);
		} else if (isTornApiError(error)) {
			if (isTemporaryTornApiError(error.code)) {
				logger.to("local").info(`Torn's API is temporarily unavailable while ${message}.`, error);
			} else if (isExpectedTornApiError(error.code)) {
				logger.to("local").info(`Torn's API is currently not giving the expected response while ${message}.`, error);
			} else {
				logger.error(`Error while ${message}.`, error);
			}
		} else {
			logger.error(`Error while ${message}.`, error);
		}
	}
}

async function verifyTime() {
	const savedTime = await ttStorage.get("time");

	const now = Date.now();
	if (savedTime != null && savedTime > Date.now()) {
		logger.warn("Detected a desynchronized time! Resetting timed data.");
		await ttCache.clear();
		await Promise.all([
			updateUserdata(true),
			updateFactiondata(),
			updateCompanydata(),
			updateTorndata(),
			updateStocks(),
			updateStakeouts(true),
			updateFactionStakeouts(true),
		]);
	}

	await ttStorage.set({ time: now });
}
