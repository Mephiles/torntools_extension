import { setupTravelHomePage } from "@common/pages/travel-home-page";
import { fetchData } from "@common/utilities/connections/api-fetcher";
import { ttCache } from "@common/utilities/storage/cache";
import { setTorndata, setUserdata, torndata, userdata } from "@common/utilities/storage/database";
import { FEATURE_MANAGER } from "@common/utils/context";
import { isAbroad, isFlying } from "@common/utils/functions/torn";
import { TO_MILLIS } from "@common/utils/functions/utilities";
import TravelCooldownsFeature from "@features/travel-cooldowns/travel-cooldowns";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import type { TornEducationResponse, UserBarsResponse, UserCooldownsResponse, UserEducationResponse, UserMoneyResponse } from "tornapi-typescript";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	if (isFlying() || isAbroad()) return;

	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_tc", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();

	const key = await requiresAPIKey();

	await Promise.all([fetchUserdataData(key), fetchTornEducation(key), setupTravelHomePage()]);

	FEATURE_MANAGER.registerFeature(new TravelCooldownsFeature());
})();

async function fetchUserdataData(key: string) {
	const cached = ttCache.get("tt-travel-cooldown");
	if (cached) {
		setUserdata({ ...userdata, ...cached });
		return;
	}

	const data = await fetchData<UserBarsResponse & UserCooldownsResponse & UserEducationResponse & UserMoneyResponse>("tornv2", {
		section: "user",
		selections: ["bars", "cooldowns", "education", "money"],
		key: key,
		includeKey: true,
	});

	ttCache.set({ "tt-travel-cooldown": data }, TO_MILLIS.MINUTES);

	setUserdata({ ...userdata, ...data });
}

async function fetchTornEducation(key: string) {
	const cached = ttCache.get("tt-torn-education");
	if (cached) {
		setTorndata({ ...torndata, education: cached });
		return;
	}

	const data = (
		await fetchData<TornEducationResponse>("tornv2", {
			section: "torn",
			selections: ["education"],
			key: key,
			includeKey: true,
		})
	).education;

	ttCache.set({ "tt-torn-education": data }, TO_MILLIS.DAYS);

	setTorndata({ ...torndata, education: data });
}
