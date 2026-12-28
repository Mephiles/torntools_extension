import { setupCompanyPage } from "@common/pages/company-page.ts";
import { FEATURE_MANAGER, ttStorage } from "@common/utilities/context.ts";
import CompanyIDFeature from "@features/company-id/company-id.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ci2", settingsManifest);
	registerNetworkUserscriptContext();

	await requiresAPIKey();
	await ttStorage.change({ userdata: { date: Date.now() } });

	setupCompanyPage();

	FEATURE_MANAGER.registerFeature(new CompanyIDFeature());
})();
