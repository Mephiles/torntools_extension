import { hasAPIData } from "@common/utilities/connections/api.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { api, settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";
import styles from "./war-report-highlight.module.css";

async function highlightName() {
	await requireElement(".members-list");

	findElement(`li:has(.member a[href*='${api.torn.owner}'])`, true)?.classList.add(styles.warReportHighlight);
}

export default class WarReportHighlightFeature extends Feature {
	constructor() {
		super("War Report Highlight", "faction");
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.pages.faction.warReportHighlight;
	}

	override async execute() {
		await highlightName();
	}

	override storageKeys() {
		return ["settings.pages.faction.warReportHighlight"];
	}
}
