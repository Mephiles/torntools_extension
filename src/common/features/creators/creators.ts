import "./creators.css";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { torntools } from "@common/utilities/icons/torntools.ts";
import { CORE_TEAM } from "@common/utilities/team.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

async function showCreators() {
	const id = parseInt(
		(await requireElement(".basic-information .profile-container ul.info-table .user-info-value > *:first-child")).textContent!.match(
			/(?<=\[)\d*(?=])/i,
		)![0],
	);

	const creator = CORE_TEAM.find(({ torn }) => torn === id);
	if (!creator) return;

	const title = Array.isArray(creator.title) ? creator.title[0] : creator.title;

	findElement(".content-wrapper .content-title").insertAdjacentElement(
		"afterend",
		elementBuilder({
			type: "div",
			class: "tt-creator",
			children: [torntools(), elementBuilder({ type: "span", text: title })],
		}),
	);
}

export default class CreatorsFeature extends Feature {
	constructor() {
		super("Creators", "profile");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return true;
	}

	override async execute() {
		await showCreators();
	}
}
