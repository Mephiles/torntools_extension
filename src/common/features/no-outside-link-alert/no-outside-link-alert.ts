import { SCRIPT_INJECTOR } from "@common/utilities/context.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { ExecutionTiming, Feature } from "@features/feature.ts";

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
