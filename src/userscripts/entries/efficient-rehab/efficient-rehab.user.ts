import { FEATURE_MANAGER, ttStorage } from "@common/utilities/context.ts";
import { setUserdata, userdata } from "@common/utilities/storage/database.ts";
import type { DatabaseUserdata } from "@common/utilities/storage/database.ts";
import { TO_MILLIS } from "@common/utilities/utilities.ts";
import EfficientRehabFeature from "@features/efficient-rehab/efficient-rehab.ts";
import { registerEfficientRehabInjector } from "@userscripts/runtime/context/injectors/efficient-rehab.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import type { PersonalStatsDrugs } from "tornapi-typescript";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_er", settingsManifest);
	registerNetworkUserscriptContext();
	registerXHRInjector();
	registerEfficientRehabInjector();

	await requiresAPIKey();

	await Promise.all([fetchUserRehabAmount(), ttStorage.change({ settings: { pages: { travel: { efficientRehabSelect: true } } } })]);

	FEATURE_MANAGER.registerFeature(new EfficientRehabFeature());
})();

async function fetchUserRehabAmount() {
	const { personalstats } = await apiSelections("user", ["personalstats"], { params: { cat: "drugs" }, ttl: TO_MILLIS.DAYS, store: false });
	const drugs = (personalstats as PersonalStatsDrugs).drugs;

	setUserdata({ ...userdata, personalstats: { ...userdata.personalstats, drugs } as DatabaseUserdata["personalstats"] });
}
