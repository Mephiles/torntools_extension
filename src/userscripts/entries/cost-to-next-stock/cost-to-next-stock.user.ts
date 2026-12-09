import { fetchData } from "@common/utilities/connections/api-fetcher";
import { ttCache } from "@common/utilities/storage/cache";
import { setStockdata, setUserdata, stockdata, userdata } from "@common/utilities/storage/database";
import { FEATURE_MANAGER } from "@common/utils/context";
import { TO_MILLIS } from "@common/utils/functions/utilities";
import CostToNextStockFeature from "@features/cost-to-next-stock/cost-to-next-stock.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import type { TornStocksResponse, UserStocksResponse } from "tornapi-typescript";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_ctns", settingsManifest);
	registerNetworkUserscriptContext();

	const key = await requiresAPIKey();
	await Promise.all([fetchUserStocks(key), fetchTornStocks(key)]);

	FEATURE_MANAGER.registerFeature(new CostToNextStockFeature());
})();

async function fetchUserStocks(key: string) {
	const cached = ttCache.get("tt-user-stocks");
	if (cached) {
		setUserdata({ ...userdata, ...cached });
		return;
	}

	const data = await fetchData<UserStocksResponse>("tornv2", {
		section: "user",
		selections: ["stocks"],
		key: key,
		includeKey: true,
	});

	ttCache.set({ "tt-user-stocks": data }, TO_MILLIS.MINUTES * 5);

	setUserdata({ ...userdata, ...data });
}

async function fetchTornStocks(key: string) {
	const cached = ttCache.get("tt-torn-stocks");
	if (cached && Array.isArray(cached)) {
		setStockdata({ ...stockdata, stocks: cached });
		return;
	}

	const data = (
		await fetchData<TornStocksResponse>("tornv2", {
			section: "torn",
			selections: ["stocks"],
			key: key,
			includeKey: true,
		})
	).stocks;

	ttCache.set({ "tt-torn-stocks": data }, TO_MILLIS.MINUTES * 15);

	setStockdata({ ...stockdata, stocks: data });
}
