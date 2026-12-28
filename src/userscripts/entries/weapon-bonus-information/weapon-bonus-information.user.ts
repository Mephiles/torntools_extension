import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import WeaponBonusInformationFeature from "@features/weapon-bonus-information/weapon-bonus-information.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_wbi", settingsManifest);
	registerXHRInjector();

	FEATURE_MANAGER.registerFeature(new WeaponBonusInformationFeature());
})();
