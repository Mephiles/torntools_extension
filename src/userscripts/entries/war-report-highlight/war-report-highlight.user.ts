import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { getPage } from "@common/utilities/torn.ts";
import ChainReportHighlightFeature from "@features/war-report-highlight/chain-report-highlight.ts";
import WarReportHighlightFeature from "@features/war-report-highlight/war-report-highlight.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context.ts";
import { requiresAPIKey } from "@userscripts/runtime/script-fetch.ts";
import settingsManifest from "./settings-manifest.ts";

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_wrh", settingsManifest);

	if (getPage() === "chainreport") {
		FEATURE_MANAGER.registerFeature(new ChainReportHighlightFeature());
		return;
	}

	registerNetworkUserscriptContext();

	await requiresAPIKey();

	FEATURE_MANAGER.registerFeature(new WarReportHighlightFeature());
})();
