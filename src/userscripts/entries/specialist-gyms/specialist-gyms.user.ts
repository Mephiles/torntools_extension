import { setupGymPage } from "@common/pages/gym-page.ts";
import { fetchData } from "@common/utilities/connections/api-fetcher";
import { FEATURE_MANAGER } from "@common/utilities/context";
import { logger } from "@common/utilities/logging/logger";
import { ttCache } from "@common/utilities/storage/cache";
import { api, setTorndata, torndata } from "@common/utilities/storage/database";
import { TO_MILLIS } from "@common/utilities/utilities";
import SpecialistGymsFeature from "@features/specialist-gyms/specialist-gyms.svelte";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { optionalAPIKey } from "@userscripts/runtime/script-fetch.ts";
import type { TornGymsResponse } from "tornapi-typescript";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_sg", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();

	optionalAPIKey();

	await Promise.all([loadGyms(), setupGymPage()]);

	FEATURE_MANAGER.registerFeature(new SpecialistGymsFeature());
})();

/** The train limit needs the gym dots, which the extension normally gets from the API background update. */
async function loadGyms() {
	if (!api.torn.key) return;

	const cached = ttCache.get("tt-torndata-gyms");
	if (cached) {
		setTorndata({ ...torndata, gyms: cached });
		return;
	}

	try {
		const data = await fetchData<TornGymsResponse>("tornv2", { section: "torn", selections: ["gyms"] });

		ttCache.set({ "tt-torndata-gyms": data.gyms }, TO_MILLIS.DAYS);

		setTorndata({ ...torndata, gyms: data.gyms });
	} catch (error) {
		logger.error("Couldn't load the gym data, so training won't be limited by your specialist gyms.", error);
	}
}
