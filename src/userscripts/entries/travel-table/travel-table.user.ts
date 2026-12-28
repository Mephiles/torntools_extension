import { setupTravelAbroadPage } from "@common/pages/travel-abroad-page.ts";
import { setupTravelHomePage } from "@common/pages/travel-home-page.ts";
import { FEATURE_MANAGER, ttStorage } from "@common/utilities/context.ts";
import { isAbroad, isFlying } from "@common/utilities/torn.ts";
import TravelSyncFeature from "@features/travel-table/travel-table-sync.ts";
import TravelTableFeature from "@features/travel-table/travel-table.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_tt", settingsManifest);
	registerNetworkUserscriptContext();
	registerFetchInjector();

	await ScriptItemResolver.loadItems();

	await Promise.all([
		setupActivePage(),
		ttStorage.change({
			settings: {
				external: {
					yata: !isAbroad(), // Disabling YATA for uploading data because they block unknown clients.
					prometheus: true,
					tornintel: true,
				},
				pages: { travel: { autoTravelTableCountry: true } },
				apiUsage: { user: { travel: false } },
			},
		}),
	]);

	if (isAbroad()) {
		FEATURE_MANAGER.registerFeature(new TravelSyncFeature());
		return;
	}

	FEATURE_MANAGER.registerFeature(new TravelTableFeature());
})();

async function setupActivePage() {
	if (isAbroad()) await setupTravelAbroadPage();
	else if (!isFlying()) await setupTravelHomePage();
}
