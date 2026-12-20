import { BACKUP_CALENDAR_2026 } from "@common/constants/fallback/backup-calendar.ts";
import { setupItemPage } from "@common/pages/item-page";
import { FEATURE_MANAGER } from "@common/utilities/context";
import { setTorndata, torndata } from "@common/utilities/storage/database";
import type { DatabaseTorndata } from "@common/utilities/storage/database";
import AlcoholNerveFeature from "@features/alcohol-nerve/alcohol-nerve";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context";
import { registerInjectorUserscriptContext } from "@userscripts/runtime/context/script-injector-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { apiSelections } from "@userscripts/runtime/script-api-selections";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_an", settingsManifest);
	registerNetworkUserscriptContext();
	registerInjectorUserscriptContext();
	await ScriptItemResolver.loadItems();

	await requiresAPIKey();

	writeTornCalendar();
	await apiSelections("user", ["perks"]);

	setupItemPage();

	FEATURE_MANAGER.registerFeature(new AlcoholNerveFeature());
})();

function writeTornCalendar() {
	setTorndata({
		...(torndata ?? ({} as DatabaseTorndata)),
		calendar: BACKUP_CALENDAR_2026.calendar,
	});
}
