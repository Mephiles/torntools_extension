import "./hide-tutorials.css";
import { settings } from "@common/utilities/storage/database.ts";
import { ExecutionTiming, Feature } from "@features/feature.ts";

async function applyStyle() {
	document.documentElement.style.setProperty("--torntools-hide-tutorials", settings.pages.global.hideTutorials ? "none" : "flex");
}

export default class HideTutorialsFeature extends Feature {
	constructor() {
		super("Hide Tutorials", "global", ExecutionTiming.IMMEDIATELY);
	}

	override isEnabled() {
		return settings.pages.global.hideTutorials;
	}

	override async execute() {
		await applyStyle();
	}

	override storageKeys() {
		return ["settings.pages.global.hideTutorials"];
	}

	override requiresScreenInformation(): boolean {
		return false;
	}
}
