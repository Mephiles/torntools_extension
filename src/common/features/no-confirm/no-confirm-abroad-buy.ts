import { settings } from "@common/utilities/storage/database.ts";
import { isAbroad } from "@common/utilities/torn.ts";
import { DisabledUntilNoticeFeature } from "@features/feature.ts";

export default class NoConfirmAbroadBuyFeature extends DisabledUntilNoticeFeature {
	constructor() {
		super("Abroad Buy No Confirm", "travel");
	}

	override precondition() {
		return isAbroad();
	}

	override isEnabled() {
		return settings.scripts.noConfirm.abroadItemBuy;
	}
}
