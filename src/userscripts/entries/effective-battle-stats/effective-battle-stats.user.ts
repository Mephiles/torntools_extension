import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import EffectiveBattleStatsFeature from "@features/effective-battle-stats/effective-battle-stats.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ebs", settingsManifest);

	FEATURE_MANAGER.registerFeature(new EffectiveBattleStatsFeature());
})();
