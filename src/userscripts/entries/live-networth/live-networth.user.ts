import { FEATURE_MANAGER } from "@common/utilities/context";
import LiveNetworthFeature from "@features/live-networth/live-networth";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { apiSelections } from "@userscripts/runtime/script-api-selections";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_we", settingsManifest);
	registerNetworkUserscriptContext();

	await requiresAPIKey();

	await apiSelections("user", ["personalstats", "networth"], { params: { cat: "all" } });

	FEATURE_MANAGER.registerFeature(new LiveNetworthFeature());
})();
