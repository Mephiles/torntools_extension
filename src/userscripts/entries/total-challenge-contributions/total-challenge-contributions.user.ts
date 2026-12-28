import { setupFactionsPage } from "@common/pages/factions-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import TotalChallengeContributionsFeature from "@features/total-challenge-contributions/total-challenge-contributions.ts";
import { registerFetchInjector } from "@userscripts/runtime/context/injectors/fetch.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_tcc", settingsManifest);
	registerFetchInjector();
	registerXHRInjector();

	const feature = new TotalChallengeContributionsFeature();
	if (!feature.precondition()) return;

	await setupFactionsPage();

	FEATURE_MANAGER.registerFeature(feature);
})();
