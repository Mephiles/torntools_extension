import { setupGymPage } from "@common/pages/gym-page.ts";
import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { FEATURE_MANAGER } from "@common/utilities/context";
import { logger } from "@common/utilities/logging/logger.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { setTorndata, setUserdata, torndata, userdata } from "@common/utilities/storage/database.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import GymGainEstimateFeature from "@features/gym-gain-estimate/gym-gain-estimate";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import type { TornGymsResponse, UserPerksResponse } from "tornapi-typescript";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_gge", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();

	const key = await requiresAPIKey();

	await Promise.all([
		loadGyms(key),
		fetchUserPerks(key).catch(logger.error), // perks are optional, so doesn't need to be blocking
		setupGymPage(),
	]);

	FEATURE_MANAGER.registerFeature(new GymGainEstimateFeature());
})();

async function loadGyms(key: string) {
	const cached = ttCache.get("tt-torndata-gyms");
	if (cached) {
		setTorndata({ ...torndata, gyms: cached });
		return;
	}

	const data = await fetchData<TornGymsResponse>("tornv2", { section: "torn", selections: ["gyms"], key });

	ttCache.set({ "tt-torndata-gyms": data }, TO_MILLIS.DAYS);

	setTorndata({ ...torndata, gyms: data.gyms });
}

async function fetchUserPerks(key: string) {
	const cached = ttCache.get("tt-user-perks-v2");
	if (cached) {
		setUserdata({ ...userdata, ...cached });
		return;
	}

	const data = await fetchData<UserPerksResponse>("tornv2", {
		section: "user",
		selections: ["perks"],
		key: key,
		includeKey: true,
	});

	ttCache.set({ "tt-user-perks-v2": data }, TO_MILLIS.DAYS);

	setUserdata({ ...userdata, ...data });
}
