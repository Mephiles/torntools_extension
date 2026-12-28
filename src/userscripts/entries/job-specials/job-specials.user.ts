import { setupCompanyPage } from "@common/pages/company-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import JobSpecialsFeature from "@features/job-specials/job-specials.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_js", settingsManifest);

	setupCompanyPage();

	FEATURE_MANAGER.registerFeature(new JobSpecialsFeature());
})();
