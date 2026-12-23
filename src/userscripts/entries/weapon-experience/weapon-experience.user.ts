import { setupAttackLoaderPage } from "@common/pages/attack-loader-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context";
import WeaponExperienceFeature from "@features/weapon-experience/weapon-experience";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { apiSelections } from "@userscripts/runtime/script-api-selections";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_we", settingsManifest);
	registerNetworkUserscriptContext();
	registerFetchInjector();

	await requiresAPIKey();

	await apiSelections("user", ["weaponexp"]);

	setupAttackLoaderPage();

	FEATURE_MANAGER.registerFeature(new WeaponExperienceFeature());
})();
