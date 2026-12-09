import { BACKUP_CALENDAR_2026 } from "@common/constants/fallback/backup-calendar.ts";
import { setupItemPage } from "@common/pages/item-page";
import { fetchData } from "@common/utilities/connections/api-fetcher";
import { ttCache } from "@common/utilities/storage/cache";
import { setTorndata, setUserdata, torndata, userdata } from "@common/utilities/storage/database";
import type { DatabaseTorndata } from "@common/utilities/storage/database";
import { FEATURE_MANAGER } from "@common/utils/context";
import { TO_MILLIS } from "@common/utils/functions/utilities";
import AlcoholNerveFeature from "@features/alcohol-nerve/alcohol-nerve";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver";
import type { UserPerksResponse } from "tornapi-typescript";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_an", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();
	await ScriptItemResolver.loadItems();

	const key = await requiresAPIKey();

	writeTornCalendar();
	await fetchUserPerks(key);

	setupItemPage();

	FEATURE_MANAGER.registerFeature(new AlcoholNerveFeature());
})();

async function fetchUserPerks(key: string) {
	const cached = ttCache.get("tt-user-perks-v2");
	if (cached) {
		setUserdata({ ...userdata, ...cached });
		return;
	}

	const data = await fetchData<UserPerksResponse>("tornv2", {
		section: "user",
		selections: ["perks"],
		key: key,
		includeKey: true,
	});

	ttCache.set({ "tt-user-perks-v2": data }, TO_MILLIS.DAYS);

	setUserdata({ ...userdata, ...data });
}

function writeTornCalendar() {
	setTorndata({
		...(torndata ?? ({} as DatabaseTorndata)),
		calendar: BACKUP_CALENDAR_2026.calendar,
	});
}
