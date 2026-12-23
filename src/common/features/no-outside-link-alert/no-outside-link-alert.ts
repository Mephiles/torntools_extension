import { SCRIPT_INJECTOR } from "@common/utilities/context";
import { settings } from "@common/utilities/storage/database";
import { ExecutionTiming, Feature } from "@features/feature";

export default class NoOutsideLinkAlertFeature extends Feature {
	constructor() {
		super("No Outside Link Alert", "global", ExecutionTiming.IMMEDIATELY);
	}

	override isEnabled() {
		return settings.pages.global.noOutsideLinkAlert;
	}

	override initialise() {
		SCRIPT_INJECTOR.injectNoOutsideLinkAlert();
	}

	override requiresScreenInformation() {
		return false;
	}

	override storageKeys() {
		return ["settings.pages.global.noOutsideLinkAlert"];
	}
}
