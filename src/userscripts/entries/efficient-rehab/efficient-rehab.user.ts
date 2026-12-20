import { FEATURE_MANAGER, ttStorage } from "@common/utilities/context";
import { setUserdata, userdata } from "@common/utilities/storage/database";
import type { DatabaseUserdata } from "@common/utilities/storage/database";
import { TO_MILLIS } from "@common/utilities/utilities";
import EfficientRehabFeature from "@features/efficient-rehab/efficient-rehab";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { apiSelections } from "@userscripts/runtime/script-api-selections";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import type { PersonalStatsDrugs } from "tornapi-typescript";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_er", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();

	await requiresAPIKey();

	await Promise.all([fetchUserRehabAmount(), ttStorage.change({ settings: { pages: { travel: { efficientRehabSelect: true } } } })]);

	FEATURE_MANAGER.registerFeature(new EfficientRehabFeature());
})();

async function fetchUserRehabAmount() {
	const { personalstats } = await apiSelections("user", ["personalstats"], { params: { cat: "drugs" }, ttl: TO_MILLIS.DAYS, store: false });
	const drugs = (personalstats as PersonalStatsDrugs).drugs;

	setUserdata({ ...userdata, personalstats: { ...userdata.personalstats, drugs } as DatabaseUserdata["personalstats"] });
}
