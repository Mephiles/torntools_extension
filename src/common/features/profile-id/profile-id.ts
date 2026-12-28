import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { toClipboard } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

async function addID() {
	await requireElement(".basic-info .info-table > *:first-child");

	const title = findElement("h4#skip-to-content");
	title.textContent = `${title.textContent!.trim().match(/(.*)'s? Profile/i)![1]} [${getUserID()}]`;
	title.setAttribute("title", "Click to copy.");
	title.addEventListener("click", copyID);
}
function copyID() {
	toClipboard(findElement("h4#skip-to-content").textContent);
}

function getUserID() {
	return parseInt(
		findElement(".basic-information .profile-container ul.info-table .user-info-value > *:first-child").textContent!.match(/(?<=\[)\d*(?=])/i)![0],
	);
}

export default class ProfileIDFeature extends Feature {
	constructor() {
		super("Profile ID", "profile");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.profile.idBesideProfileName;
	}

	override async execute() {
		await addID();
	}

	override storageKeys() {
		return ["settings.pages.profile.idBesideProfileName"];
	}
}
