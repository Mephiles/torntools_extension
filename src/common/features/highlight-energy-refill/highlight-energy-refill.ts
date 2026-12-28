import "./highlight-energy-refill.css";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { isPageWithSidebar } from "@common/utilities/torn.ts";
import { ExecutionTiming, Feature } from "@features/feature.ts";

function applyStyle() {
	if (!userdata.refills.energy && settings.pages.sidebar.highlightEnergy) document.documentElement.classList.add("tt-highlight-energy-refill");
	else document.documentElement.classList.remove("tt-highlight-energy-refill");
}

export default class HighlightEnergyRefillFeature extends Feature {
	constructor() {
		super("Highlight Energy Refill", "sidebar", ExecutionTiming.IMMEDIATELY);
	}

	override precondition() {
		return isPageWithSidebar();
	}

	override async requirements() {
		if (!hasAPIData() || !settings.apiUsage.user.refills) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.pages.sidebar.highlightEnergy;
	}

	override async execute() {
		await requireElement("body");
		applyStyle();
	}

	override storageKeys() {
		return ["settings.pages.sidebar.highlightEnergy", "userdata.refills.energy"];
	}

	override requiresScreenInformation(): boolean {
		return false;
	}
}
