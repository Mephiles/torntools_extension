import { CSVExport } from "@common/utilities/csv.ts";
import { createContainer } from "@common/utilities/dom/containers.ts";
import { elementBuilder, getSearchParameters } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { PHFillTable } from "@common/utilities/icons/phosphor-icons.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus, getUsername } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import styles from "./csv-war-report.module.css";

async function addCSVContainer() {
	await requireElement(".faction-war");

	const { options } = createContainer("War Report", {
		previousElement: findElement(".content-wrapper .content-title"),
		onlyHeader: true,
	});

	const exportButton = elementBuilder({
		type: "div",
		class: styles.exportButton,
		children: [PHFillTable(), elementBuilder({ type: "span", class: "text", text: "CSV" })],
		events: {
			click() {
				const warID = getSearchParameters().get("warID");
				const csv = new CSVExport(`War Report [${warID}]`);

				for (const selector of ["enemy", "your"]) {
					csv.append(findElement(`.faction-war .${selector}`).textContent);
					csv.append("Members", "Level", "Points", "Joins", "Clears");

					const members = findAllElements(`.${selector}-faction .members-list > *[class]`);
					if (members.length) {
						for (const row of members) {
							csv.append(
								getUsername(row).combined,
								findElement(".lvl", row).textContent,
								findElement(".points", row).textContent,
								findElement(".joins", row).textContent,
								findElement(".knock-off", row).textContent,
							);
						}
					} else csv.append("None");
				}

				csv.download();
			},
		},
	});
	options.appendChild(exportButton);
}

export default class CSVWarReportFeature extends Feature {
	constructor() {
		super("War Report to CSV", "faction");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.faction.csvWarReport;
	}

	override async execute() {
		await addCSVContainer();
	}

	override storageKeys() {
		return ["settings.pages.faction.csvWarReport"];
	}
}
