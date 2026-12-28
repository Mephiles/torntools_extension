import { setupFactionsPage } from "@common/pages/factions-page.ts";
import { FEATURE_MANAGER } from "@common/utilities/context.ts";
import { getSearchParameters } from "@common/utilities/dom/dom.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { getPage } from "@common/utilities/torn.ts";
import CSVChainReportFeature from "@features/csv-chain-report/csv-chain-report.ts";
import { CSVChallengeContributionsFeature } from "@features/csv-challenge-contributions/csv-challenge-contributions.ts";
import CSVRaidReportFeature from "@features/csv-raid-report/csv-raid-report.ts";
import CSVRankedWarReportFeature from "@features/csv-ranked-war-report/csv-ranked-war-report.ts";
import CSVWarReportFeature from "@features/csv-war-report/csv-war-report.ts";
import type { Feature } from "@features/feature.ts";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context.ts";
import { registerDatabaseUserscriptContext } from "@userscripts/runtime/context/script-database-context.ts";
import settingsManifest from "./settings-manifest.ts";

const REPORTS: Record<string, new () => Feature> = {
	chainreport: CSVChainReportFeature,
	raidreport: CSVRaidReportFeature,
	rankreport: CSVRankedWarReportFeature,
	warreport: CSVWarReportFeature,
};

(async () => {
	registerCoreUserscriptContext();
	await registerDatabaseUserscriptContext("tt_cr", settingsManifest);

	if (getPage() === "factions") {
		await setupFactionsPage();

		FEATURE_MANAGER.registerFeature(new CSVChallengeContributionsFeature());
		return;
	}

	const ReportFeature = REPORTS[getSearchParameters().get("step") ?? ""];
	if (!ReportFeature) {
		logger.warn("Failed to decide what feature to run.", getSearchParameters().get("step"));
		return;
	}

	FEATURE_MANAGER.registerFeature(new ReportFeature());
})();
