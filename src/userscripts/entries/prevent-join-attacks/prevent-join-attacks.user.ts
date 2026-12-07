import { setupAttackLoaderPage } from "@common/pages/attack-loader-page.ts";
import { fetchData } from "@common/utilities/connections/api-fetcher";
import { FEATURE_MANAGER } from "@common/utilities/context";
import { ttCache } from "@common/utilities/storage/cache";
import { setFactiondata } from "@common/utilities/storage/database";
import type { DatabaseFactiondata } from "@common/utilities/storage/database";
import { TO_MILLIS } from "@common/utilities/utilities";
import PreventJoinAttacksFeature from "@features/prevent-join-attacks/prevent-join-attacks";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import type { FactionBasicResponse, FactionWarsResponse } from "tornapi-typescript";
import settingsManifest from "./settings-manifest.ts";

const CACHE_KEY = "tt-prevent-join-attacks-factiondata";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_pja", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();

	// Fail closed: war data persisted by an earlier session must not suppress the warning.
	setFactiondata({ access: "none", date: 0 });

	const key = await requiresAPIKey();
	await fetchFactionWars(key);

	setupAttackLoaderPage();

	FEATURE_MANAGER.registerFeature(new PreventJoinAttacksFeature());
})();

async function fetchFactionWars(key: string) {
	const cached = ttCache.get<DatabaseFactiondata>(CACHE_KEY);
	if (cached) {
		setFactiondata(cached);
		return;
	}

	try {
		const data = await fetchData<FactionBasicResponse & FactionWarsResponse>("tornv2", {
			section: "faction",
			selections: ["basic", "wars"],
			key: key,
			includeKey: true,
			silent: true,
		});

		// Only "wars" is needed here; the extension fills in the other factiondata selections.
		const factiondata = { access: "basic", date: Date.now(), ...data } as DatabaseFactiondata;

		ttCache.set({ [CACHE_KEY]: factiondata }, TO_MILLIS.MINUTES * 30);
		setFactiondata(factiondata);
	} catch {
		// Without faction data the feature falls back to showing the warning.
	}
}
