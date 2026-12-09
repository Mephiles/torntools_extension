import { SCRIPT_INJECTOR } from "@common/utilities/context";
import { executeScript } from "@common/utilities/dom/dom";
import { settings } from "@common/utilities/storage/database";
import { ExecutionTiming, Feature } from "@features/feature";

function injectAdjustments() {
	SCRIPT_INJECTOR.injectXHR();

	executeScript(browser.runtime.getURL("/item-no-confirm--inject.js"), false);
}

export default class ItemNoConfirmItemsFeature extends Feature {
	constructor() {
		super("Item No Confirm", "items", ExecutionTiming.IMMEDIATELY);
	}

	override isEnabled() {
		return settings.scripts.noConfirm.itemEquip;
	}

	override execute() {
		injectAdjustments();
	}
}
