import { setupHospitalPage } from "@common/pages/hospital-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import HospitalFilterFeature from "@features/hospital-filter/hospital-filter.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_fmf", settingsManifest);

	setupHospitalPage();

	FEATURE_MANAGER.registerFeature(new HospitalFilterFeature());
})();
