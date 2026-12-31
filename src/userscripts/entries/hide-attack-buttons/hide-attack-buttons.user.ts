import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import HideAttackButtonsFeature from "@features/hide-attack-buttons/hide-attack-buttons.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_hab", settingsManifest);

	const feature = new HideAttackButtonsFeature();
	if (!feature.isEnabled() || !feature.precondition()) return;

	FEATURE_MANAGER.registerFeature(feature);
})();
