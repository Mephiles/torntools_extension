import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { requireSidebar } from "@common/utilities/dom/requires.ts";
import { settings } from "@common/utilities/storage/database.ts";
import HideIconsFeature from "@features/hide-icons/hide-icons.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_hi", settingsManifest);

	if (settings.hideIcons.length === 0) return;

	const hasSidebar = await requireSidebar().then(
		() => true,
		() => false,
	);
	if (!hasSidebar) return;

	FEATURE_MANAGER.registerFeature(new HideIconsFeature());
})();
