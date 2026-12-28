import { hasAPIData } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { buildScoutInformation, scouterService } from "@features/ff-scouter/ff-scouter.ts";
import type { ScouterService } from "@features/ff-scouter/ff-scouter.ts";

let SCOUTER_SERVICE: ScouterService;

async function showFF() {
	const id = getUserID();
	if (!id) return;

	const scout = await SCOUTER_SERVICE.scoutSingle(id);
	const { message, className, detailMessage } = buildScoutInformation(scout);

	const element = elementBuilder({
		type: "span",
		class: ["tt-ff-scouter-attack", className],
		text: detailMessage ? `${message}: ${detailMessage}` : message,
	});

	const title = await requireElement("[class*='topSection___']");
	title.insertAdjacentElement("afterend", element);
}
function getUserID() {
	const params = new URL(location.href).searchParams;
	const id = params.get("user2ID");
	if (!id) return null;

	return parseInt(id);
}

export default class FFScouterAttackFeature extends Feature {
	constructor() {
		super("FF Scouter Attack", "ff-scouter");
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
		return settings.scripts.ffScouter.attack;
	}

	override initialise() {
		SCOUTER_SERVICE = scouterService()!;
	}

	override async execute() {
		await showFF();
	}

	override storageKeys(): string[] {
		return ["settings.scripts.ffScouter.attack", "settings.external.ffScouter"];
	}
}
