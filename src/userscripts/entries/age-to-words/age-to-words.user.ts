import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import AgeToWordsFeature from "@features/age-to-words/age-to-words.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_atw", settingsManifest);

	FEATURE_MANAGER.registerFeature(new AgeToWordsFeature());
})();
