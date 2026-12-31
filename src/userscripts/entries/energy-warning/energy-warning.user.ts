import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import EnergyWarningFeature from "@features/energy-warning/energy-warning.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ew", settingsManifest);
	registerNetworkUserscriptContext();
	await ScriptItemResolver.loadItems();

	const feature = new EnergyWarningFeature();
	if (!feature.precondition()) return;

	FEATURE_MANAGER.registerFeature(feature);
})();
