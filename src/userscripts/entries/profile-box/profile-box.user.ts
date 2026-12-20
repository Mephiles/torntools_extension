import { createOverlay } from "@common/pages/global-page";
import { FEATURE_MANAGER } from "@common/utilities/context";
import ProfileBoxFeature from "@features/profile-box/profile-box";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { apiSelections } from "@userscripts/runtime/script-api-selections";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import { applySettingsDefaults, getEffectiveSettings } from "@userscripts/settings/shared-settings";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();

	await applySettingsDefaults({ pages: { profile: { boxSpy: false } } });

	const settings = getEffectiveSettings();
	const spiesEnabled = settings.external.tornstats || settings.external.yata;

	await registerDatabaseUserscriptContext("tt_pb", {
		...settingsManifest,
		overrides: [...(settingsManifest.overrides ?? []), { path: "settings.apiUsage.user.battlestats", value: spiesEnabled }],
	});
	registerNetworkUserscriptContext();

	await requiresAPIKey();

	await apiSelections("user", spiesEnabled ? ["workstats", "personalstats", "battlestats"] : ["workstats", "personalstats"], { params: { cat: "all" } });

	createOverlay();

	FEATURE_MANAGER.registerFeature(new ProfileBoxFeature());
})();
