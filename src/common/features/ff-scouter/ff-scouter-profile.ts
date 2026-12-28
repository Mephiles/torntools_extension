import { appendToBuildProfileTitleBar } from "@common/pages/profile-page.ts";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { buildScoutInformation, scouterService } from "@features/ff-scouter/ff-scouter.ts";
import type { ScouterResult, ScouterService } from "@features/ff-scouter/ff-scouter.ts";

let SCOUTER_SERVICE: ScouterService;

async function showFF() {
	await requireElement(".basic-info .info-table > *:first-child");

	const id = getUserID();

	SCOUTER_SERVICE.scoutSingle(id)
		.then((scout) => showResult(scout))
		.catch((reason) => {
			if ("error" in reason) {
				showResult({ player_id: id, message: reason.error, message_short: reason.error, isError: true });
			} else {
				logger.to("local").error("Failed to scout ff for the profile.", reason);
			}
		});
}

function showResult(scout: ScouterResult) {
	const { message, className, detailMessage } = buildScoutInformation(scout);

	const element = elementBuilder({ type: "span", class: ["tt-ff-scouter-profile", className], text: message });
	if (detailMessage) {
		element.setAttribute("title", detailMessage);
		element.textContent = "Failed to scout";
		element.appendChild(elementBuilder({ type: "span", text: message }));
	}

	appendToBuildProfileTitleBar(element);
}
function getUserID() {
	return parseInt(
		findElement(".basic-information .profile-container ul.info-table .user-info-value > *:first-child").textContent.match(/(?<=\[)\d*(?=])/i)![0],
	);
}

export default class FfScouterProfileFeature extends Feature {
	constructor() {
		super("FF Scouter Profile", "ff-scouter");
	}

	override precondition(): boolean {
		return getPageStatus().access;
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";
		else if (!settings.external.ffScouter) return "FFScouter not enabled.";

		return true;
	}

	override isEnabled(): boolean {
		return settings.scripts.ffScouter.profile;
	}

	override initialise() {
		SCOUTER_SERVICE = scouterService()!;
	}

	override async execute() {
		await showFF();
	}

	override storageKeys(): string[] {
		return ["settings.scripts.ffScouter.profile", "settings.external.ffScouter"];
	}
}
