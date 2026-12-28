import { hasAPIData } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { formatDate, formatTime } from "@common/utilities/formatting.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

async function showEducationFinishTime() {
	if (!userdata.education.current) return;

	const msg = await requireElement(".msg .bold");
	const overDate = new Date(userdata.education.current.until * 1000).getTime();

	msg.insertAdjacentElement(
		"afterend",
		elementBuilder({ type: "b", text: ` (${formatDate(overDate, { showYear: true })} ${formatTime({ milliseconds: overDate })})` }),
	);
}

export default class EducationFinishTimeFeature extends Feature {
	constructor() {
		super("Education Finish Time", "education");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.education.finishTime;
	}

	override requirements() {
		if (!hasAPIData() || !settings.apiUsage.user.education) return "No API access.";
		return true;
	}

	override async execute() {
		await showEducationFinishTime();
	}

	override storageKeys() {
		return ["settings.pages.education.finishTime"];
	}
}
