import { fetchData } from "@common/utilities/connections/api-fetcher";
import { ttCache } from "@common/utilities/storage/cache";
import { setUserdata, userdata } from "@common/utilities/storage/database";
import { FEATURE_MANAGER } from "@common/utils/context";
import { TO_MILLIS } from "@common/utils/functions/utilities";
import LiveNetworthFeature from "@features/live-networth/live-networth";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import type { UserNetworthResponse, UserPersonalStatsFull } from "tornapi-typescript";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_we", settingsManifest);
	registerNetworkUserscriptContext();

	const key = await requiresAPIKey();

	await fetchLiveNetworthData(key);

	FEATURE_MANAGER.registerFeature(new LiveNetworthFeature());
})();

async function fetchLiveNetworthData(key: string) {
	const cachedPersonalStats = ttCache.get("tt-personalstats");
	const cachedNetworth = ttCache.get("tt-networth");
	const cachedLiveNetworthDate = ttCache.get("tt-live-networth-update");
	if (cachedPersonalStats && cachedNetworth) {
		setUserdata({ ...userdata, networth: cachedNetworth, personalstats: cachedPersonalStats, date: cachedLiveNetworthDate });
		return;
	}

	const data = await fetchData<UserPersonalStatsFull & UserNetworthResponse>("tornv2", {
		section: "user",
		selections: ["personalstats", "networth"],
		key: key,
		params: {
			cat: "all",
		},
		includeKey: true,
	});
	const date = Date.now();

	ttCache.set({ "tt-personalstats": data.personalstats }, TO_MILLIS.HOURS);
	ttCache.set({ "tt-networth": data.networth }, TO_MILLIS.MINUTES * 30);
	ttCache.setIndefinite({ "tt-live-networth-update": date });

	setUserdata({ ...userdata, ...data, date });
}
