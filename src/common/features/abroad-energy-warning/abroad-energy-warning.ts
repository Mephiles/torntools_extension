import "./abroad-energy-warning.css";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus, isAbroad } from "@common/utilities/torn.ts";
import { DisabledUntilNoticeFeature } from "@features/feature.ts";

export default class AbroadEnergyWarningFeature extends DisabledUntilNoticeFeature {
	constructor() {
		super("Abroad Energy Warning", "travel");
	}

	override precondition() {
		return isAbroad() && getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.travel.energyWarning;
	}

	override storageKeys() {
		return ["settings.pages.travel.energyWarning"];
	}
}
