import { setupAttackLoaderPage } from "@common/pages/attack-loader-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import WeaponExperienceFeature from "@features/weapon-experience/weapon-experience.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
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
