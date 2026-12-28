import "./user-alias.css";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";
import { getUserAliasById } from "@features/user-alias/alias.ts";

async function addAlias() {
	removeAlias();

	const nameLi = await requireElement(".profile-container.basic-info .info-table > :first-child");
	const userID = convertToNumber(findElement(".user-info-value .bold", nameLi).textContent.split("[")[1]);
	const alias = getUserAliasById(userID);
	if (!alias) return;

	const profileImg = findElement(".user.name");
	const aliasSpan = elementBuilder({ type: "span", class: "tt-user-alias", text: alias.alias });
	profileImg.insertAdjacentElement("afterend", aliasSpan);

	const cloneLi = nameLi.cloneNode(true) as Element;
	cloneLi.classList.add("tt-alias");
	findElement(".user-information-section .bold", cloneLi).textContent = "Alias";
	findElement(".user-info-value .bold", cloneLi).textContent = alias.alias;
	nameLi.insertAdjacentElement("afterend", cloneLi);
}

function removeAlias() {
	findAllElements(".tt-alias, .tt-user-alias").forEach((x) => x.remove());
}

export default class UserAliasProfileFeature extends Feature {
	constructor() {
		super("User Alias - Profile", "profile");
	}

	override isEnabled() {
		return settings.userAlias.length > 0;
	}

	override async execute() {
		await addAlias();
	}

	override storageKeys() {
		return ["settings.userAlias"];
	}
}
