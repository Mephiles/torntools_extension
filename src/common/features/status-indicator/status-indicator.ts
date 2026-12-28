import "./status-indicator.css";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

async function addIndicator() {
	const basicInfo = await requireElement(".profile-container .row.basic-info > *:first-child");

	findElement("#skip-to-content").insertAdjacentElement(
		"beforebegin",
		elementBuilder({
			type: "ul",
			class: "big tt-profile-icon",
			children: [basicInfo.cloneNode(true)],
		}),
	);
}

export default class StatusIndicatorFeature extends Feature {
	constructor() {
		super("Status Indicator", "profile");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.profile.statusIndicator;
	}

	override async execute() {
		await addIndicator();
	}

	override storageKeys() {
		return ["settings.pages.profile.statusIndicator"];
	}
}
