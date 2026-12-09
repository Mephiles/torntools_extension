import { createOverlay } from "@common/pages/global-page";
import { fetchData } from "@common/utilities/connections/api-fetcher";
import { ttCache } from "@common/utilities/storage/cache";
import { setUserdata, userdata } from "@common/utilities/storage/database";
import { FEATURE_MANAGER } from "@common/utils/context";
import { TO_MILLIS } from "@common/utils/functions/utilities";
import ProfileBoxFeature from "@features/profile-box/profile-box";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import { applySettingsDefaults, getEffectiveSettings } from "@userscripts/settings/shared-settings";
import type { UserBattleStatsResponse, UserPersonalStatsFull, UserWorkStatsResponse } from "tornapi-typescript";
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

	const key = await requiresAPIKey();
	await fetchProfileUserdata(key, spiesEnabled);

	createOverlay();

	FEATURE_MANAGER.registerFeature(new ProfileBoxFeature());
})();

async function fetchProfileUserdata(key: string, includeBattlestats: boolean) {
	const cached = ttCache.get("tt-profile-box-data");
	// A cached entry without battlestats while they are wanted means the user just enabled a connection.
	if (cached && (!includeBattlestats || cached.battlestats)) {
		setUserdata({ ...userdata, ...cached });
		return;
	}

	const data = await fetchData<UserWorkStatsResponse & UserPersonalStatsFull & UserBattleStatsResponse>("tornv2", {
		section: "user",
		selections: includeBattlestats ? ["workstats", "personalstats", "battlestats"] : ["workstats", "personalstats"],
		key: key,
		includeKey: true,
		params: { cat: "all" },
	});

	ttCache.set({ "tt-profile-box-data": data }, TO_MILLIS.DAYS);
	ttCache.set({ "tt-workstats": data.workstats }, TO_MILLIS.DAYS);
	ttCache.set({ "tt-personalstats": data.personalstats }, TO_MILLIS.DAYS);

	setUserdata({ ...userdata, ...data });
}
