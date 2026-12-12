import { setupGymPage } from "@common/pages/gym-page.ts";
import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { FEATURE_MANAGER } from "@common/utilities/context";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { setTorndata, torndata } from "@common/utilities/storage/database.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import GymSwitchFeature from "@features/gym-switch/gym-switch";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import type { TornGymsResponse } from "tornapi-typescript";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_gs2", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();

	const key = await requiresAPIKey();

	await Promise.all([loadGyms(key), setupGymPage()]);

	FEATURE_MANAGER.registerFeature(new GymSwitchFeature());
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
