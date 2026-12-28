import { SCRIPT_INJECTOR } from "@common/utilities/context.ts";
import { executeScript } from "@common/utilities/dom/dom.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { ExecutionTiming, Feature } from "@features/feature.ts";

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
