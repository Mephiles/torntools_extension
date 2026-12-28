import "./update-notice.css";
import { checkDevice, elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement, findElementWithText } from "@common/utilities/dom/find-elements.ts";
import { requireSidebar } from "@common/utilities/dom/requires.ts";
import { settings, version } from "@common/utilities/storage/database.ts";
import { isPageWithSidebar } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

async function showNotice() {
	await requireSidebar();

	if (!version.showNotice) {
		removeNotice();
		return;
	}

	if (findElement("#ttUpdateNotice", true)) return;

	const currentVersion = browser.runtime.getManifest().version;

	findElementWithText("h2", "Areas").parentElement!.insertAdjacentElement(
		"afterend",
		elementBuilder({
			type: "div",
			class: "tt-sidebar-area",
			id: "ttUpdateNotice",
			children: [
				elementBuilder({
					type: "div",
					children: [
						elementBuilder({
							type: "a",
							href: browser.runtime.getURL("/options.html#/changelog"),
							attributes: { target: "_blank" },
							children: [elementBuilder({ type: "span", text: `TornTools updated: ${currentVersion}` })],
						}),
					],
				}),
			],
		}),
	);
}

function removeNotice() {
	const notice = findElement("#ttUpdateNotice", true);
	if (notice) notice.remove();
}

export default class UpdateNoticeFeature extends Feature {
	constructor() {
		super("Update Notice", "sidebar");
	}

	override precondition() {
		return isPageWithSidebar();
	}

	override async requirements() {
		if (!(await checkDevice()).hasSidebar) return "Not supported on mobiles or tablets!";

		return true;
	}

	override isEnabled() {
		return settings.updateNotice;
	}

	override async execute() {
		await showNotice();
	}

	override storageKeys() {
		return ["settings.updateNotice", "version.showNotice"];
	}
}
