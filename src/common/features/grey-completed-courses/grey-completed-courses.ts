import "./grey-completed-courses.css";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

async function greyOut() {
	await requireElement("#education-root [class*='categoryItem__']");
	await requireElement("#education-root [class*='categoryItem__'] .react-loading-skeleton", { invert: true });

	for (const category of findAllElements("#education-root [class*='categoryItem__']")) {
		if (findElement("[class*='progressCounter__'] [class*='checkIconContainer__']", category, true)) category.classList.add("tt-grey");
	}
}

export default class GreyCompletedCoursesFeature extends Feature {
	constructor() {
		super("Grey Completed Courses", "education");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.education.greyOut;
	}

	override async execute() {
		await greyOut();
	}

	override storageKeys() {
		return ["settings.pages.education.greyOut"];
	}
}
