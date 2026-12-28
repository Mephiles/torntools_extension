import { hasAPIData } from "@common/utilities/connections/api.ts";
import { elementBuilder, isTextNode } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus, isOwnProfile } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { StatsEstimate } from "./stats-estimate.ts";

const statsEstimate = new StatsEstimate("Profile", false);

let observer: MutationObserver | undefined;

async function showEstimate() {
	const userInfoValue = await requireElement(".basic-information .info-table .user-info-value > *:first-child");

	if (settings.scripts.statsEstimate.maxLevel && settings.scripts.statsEstimate.maxLevel < getLevel()) return;

	const id = parseInt(userInfoValue.textContent.trim().match(/\[(\d*)]/i)![1]);

	const estimate = await statsEstimate.fetchEstimate(id);

	const title = findElement(".profile-right-wrapper > .profile-action .title-black");

	title.appendChild(elementBuilder({ type: "span", class: "tt-stats-estimate-profile", text: estimate }));

	observer?.disconnect();
	observer = new MutationObserver((mutations) => {
		if (!mutations.some((mutation) => Array.from(mutation.addedNodes).every(isTextNode))) return;
		if (findElement(".tt-stats-estimate-profile", title, true)) return;

		title.appendChild(elementBuilder({ type: "span", class: "tt-stats-estimate-profile", text: estimate }));
	});
	observer.observe(title, { childList: true });

	function getLevel() {
		const levelWrap = findElement(".box-info .box-value");

		return (
			(parseInt(findElement(".digit-r .digit", levelWrap).textContent) || 0) * 100 +
			(parseInt(findElement(".digit-m .digit", levelWrap).textContent) || 0) * 10 +
			parseInt(findElement(".digit-l .digit", levelWrap).textContent)
		);
	}
}

export default class StatsEstimateProfileFeature extends Feature {
	constructor() {
		super("Stats Estimate Profile", "profiles");
	}

	override precondition() {
		return getPageStatus().access && !isOwnProfile();
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.scripts.statsEstimate.global && settings.scripts.statsEstimate.profiles;
	}

	override async execute() {
		await showEstimate();
	}

	override storageKeys(): string[] {
		return ["settings.scripts.statsEstimate.global", "settings.scripts.statsEstimate.profiles"];
	}
}
