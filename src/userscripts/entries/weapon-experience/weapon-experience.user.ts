import { setupAttackLoaderPage } from "@common/pages/attack-loader-page.ts";
import { fetchData } from "@common/utilities/connections/api-fetcher";
import { FEATURE_MANAGER } from "@common/utilities/context";
import { ttCache } from "@common/utilities/storage/cache";
import { setUserdata, userdata } from "@common/utilities/storage/database";
import { TO_MILLIS } from "@common/utilities/utilities";
import WeaponExperienceFeature from "@features/weapon-experience/weapon-experience";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import type { UserWeaponExpResponse } from "tornapi-typescript";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_we", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();

	const key = await requiresAPIKey();

	await fetchWeaponExperienceData(key);

	setupAttackLoaderPage();

	FEATURE_MANAGER.registerFeature(new WeaponExperienceFeature());
})();

async function fetchWeaponExperienceData(key: string) {
	const cachedWeaponExperience = ttCache.get("tt-weapon-experience");
	if (cachedWeaponExperience) {
		setUserdata({ ...userdata, weaponexp: cachedWeaponExperience });
		return;
	}

	const data = await fetchData<UserWeaponExpResponse>("tornv2", {
		section: "user",
		selections: ["weaponexp"],
		key: key,
		includeKey: true,
	});

	ttCache.set({ "tt-weapon-experience": data.weaponexp }, TO_MILLIS.MINUTES * 15);

	setUserdata({ ...userdata, ...data });
}
