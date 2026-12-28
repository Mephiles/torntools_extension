import { findAllElements } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";
import styles from "./war-report-highlight.module.css";

async function highlightName() {
	await requireElement(".members-names-rows");

	findAllElements(".members-names-rows, .members-stats-rows").forEach((list) => list.classList.add(styles.warReportHighlight));
}

export default class ChainReportHighlightFeature extends Feature {
	constructor() {
		super("Chain Report Highlight", "faction");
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
