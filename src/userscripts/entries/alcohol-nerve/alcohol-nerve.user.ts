import { BACKUP_CALENDAR_2026 } from "@common/constants/fallback/backup-calendar.ts";
import { setupItemPage } from "@common/pages/item-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { setTorndata, torndata } from "@common/utilities/storage/database.ts";
import type { DatabaseTorndata } from "@common/utilities/storage/database.ts";
import AlcoholNerveFeature from "@features/alcohol-nerve/alcohol-nerve.ts";
import { registerXHRInjector } from "@userscripts/runtime/context/injectors/xhr.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { apiSelections } from "@userscripts/runtime/script-api-selections.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import { ScriptItemResolver } from "@userscripts/runtime/script-item-resolver.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_an", settingsManifest);
	registerNetworkUserscriptContext();
	registerXHRInjector();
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
