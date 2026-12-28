import { CSVExport } from "@common/utilities/csv.ts";
import { createContainer } from "@common/utilities/dom/containers.ts";
import { elementBuilder, getSearchParameters } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { PHFillTable } from "@common/utilities/icons/phosphor-icons.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getUsername } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import styles from "./csv-chain-report.module.css";

async function addCSVContainer() {
	await requireElement(".members-stats-col.respect");

	const { options } = createContainer("Chain Report", {
		previousElement: findElement(".content-wrapper .content-title"),
		onlyHeader: true,
	});
	const exportButton = elementBuilder({
		type: "div",
		class: styles.exportButton,
		children: [PHFillTable(), elementBuilder({ type: "span", class: "text", text: "CSV" })],
		events: {
			click() {
				const chainID = getSearchParameters().get("chainID");
				const csv = new CSVExport(`Chain Report [${chainID}]`);
				csv.append(findElement(".report-title-faction-name").textContent);
				csv.append(
					"Members",
					"Respect",
					"Best",
					"Avg",
					"Attacks",
					"Leave",
					"Mug",
					"Hosp",
					"War",
					"Assist",
					"Retal",
					"Overseas",
					"Draw",
					"Escape",
					"Loss",
				);

				const info = findAllElements(".members-stats-rows > *");
				findAllElements(".members-names-rows > *").forEach((member, index) => {
					csv.append(getUsername(member).combined, ...findAllElements(".members-stats-cols > *", info[index]).map((info) => info.textContent));
				});

				csv.download();
			},
		},
	});
	options.appendChild(exportButton);
}

export default class CSVChainReportFeature extends Feature {
	constructor() {
		super("Chain Report to CSV", "faction");
	}

	override isEnabled() {
		return settings.pages.faction.csvChainReport;
	}

	override async execute() {
		await addCSVContainer();
	}

	override storageKeys() {
		return ["settings.pages.faction.csvChainReport"];
	}
}
