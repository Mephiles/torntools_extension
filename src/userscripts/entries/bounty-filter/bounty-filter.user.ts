import { setupBountiesPage } from "@common/pages/bounties-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import BountyFilterFeature from "@features/bounty-filter/bounty-filter.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_bf", settingsManifest);

	await setupBountiesPage();

	FEATURE_MANAGER.registerFeature(new BountyFilterFeature());
})();
