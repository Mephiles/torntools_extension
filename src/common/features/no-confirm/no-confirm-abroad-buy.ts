import { settings } from "@common/utilities/storage/database";
import { isAbroad } from "@common/utilities/torn";
import { DisabledUntilNoticeFeature } from "@features/feature";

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
