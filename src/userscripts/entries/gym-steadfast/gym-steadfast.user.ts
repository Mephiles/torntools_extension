import { setupGymPage } from "@common/pages/gym-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context";
import GymSteadfastFeature from "@features/gym-steadfast/gym-steadfast.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { apiSelections } from "@userscripts/runtime/script-api-selections";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_gs", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();

	await requiresAPIKey();

	await Promise.all([apiSelections("user", ["perks"]), setupGymPage()]);

	FEATURE_MANAGER.registerFeature(new GymSteadfastFeature());
})();
