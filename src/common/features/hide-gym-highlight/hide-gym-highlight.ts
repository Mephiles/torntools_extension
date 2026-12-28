import "./hide-gym-highlight.css";
import { settings } from "@common/utilities/storage/database.ts";
import { isPageWithSidebar } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function hideGymHighlight() {
	document.documentElement.classList.add("tt-hide-gym-highlight");
}

export default class HideGymHighlightFeature extends Feature {
	constructor() {
		super("Hide Gym Highlight", "sidebar");
	}

	override precondition() {
		return isPageWithSidebar();
	}

	override isEnabled() {
		return settings.pages.sidebar.hideGymHighlight;
	}

	override execute() {
		hideGymHighlight();
	}

	override storageKeys() {
		return ["settings.pages.sidebar.hideGymHighlight"];
	}
}
