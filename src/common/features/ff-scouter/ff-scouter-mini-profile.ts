import { hasAPIData } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { addFetchListener } from "@common/utilities/dom/injecting/listeners.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";
import { buildScoutInformation, scouterService } from "@features/ff-scouter/ff-scouter.ts";
import type { ScouterResult, ScouterService } from "@features/ff-scouter/ff-scouter.ts";

let SCOUTER_SERVICE: ScouterService;

function initialiseMiniProfile() {
	addFetchListener(async (event) => {
		const {
			page,
			json,
			fetch: { url },
		} = event.detail;
		if (page !== "page") return;

		const params = new URL(url).searchParams;
		const sid = params.get("sid");
		if (sid !== "UserMiniProfile") return;

		await showFF(json);
	});
}

async function showFF(information: any) {
	const userId = information.user.userID;

	SCOUTER_SERVICE.scoutSingle(userId)
		.then((scout) => showResult(scout))
		.catch((reason) => {
			if ("error" in reason) {
				showResult({ player_id: userId, message: reason.error, message_short: reason.error, isError: true });
			} else {
				logger.to("local").error("Failed to scout ff for the mini profile.", reason);
			}
		});
}

async function showResult(scout: ScouterResult) {
	const { message, className, detailMessage } = buildScoutInformation(scout);

	const element = elementBuilder({ type: "span", class: ["tt-ff-scouter-mini-profile", className], text: message });
	if (detailMessage) {
		element.setAttribute("title", detailMessage);
	}

	const lastActionSection = await requireElement("#profile-mini-root .profile-container .description .last-action");
	lastActionSection.insertAdjacentElement("beforebegin", element);
}

export default class FFScouterMiniProfileFeature extends Feature {
	constructor() {
		super("FF Scouter Mini Profile", "ff-scouter");
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";
		else if (!settings.external.ffScouter) return "FFScouter not enabled.";

		return true;
	}

	override isEnabled(): boolean {
		return settings.scripts.ffScouter.miniProfile;
	}

	override async initialise() {
		SCOUTER_SERVICE = scouterService()!;
		initialiseMiniProfile();
	}

	override storageKeys(): string[] {
		return ["settings.scripts.ffScouter.miniProfile", "settings.external.ffScouter"];
	}
}
