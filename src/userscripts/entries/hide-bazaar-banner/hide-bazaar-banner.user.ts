import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { fallbackUserInformationAvailable } from "@common/utilities/dom/requires.ts";
import HideBazaarBannerFeature from "@features/hide-bazaar-banner/hide-bazaar-banner.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_hbb", settingsManifest);

	const hasUserDetails = await fallbackUserInformationAvailable();
	if (!hasUserDetails) return;

	FEATURE_MANAGER.registerFeature(new HideBazaarBannerFeature());
})();
