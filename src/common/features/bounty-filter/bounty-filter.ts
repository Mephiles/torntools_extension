import "./bounty-filter.css";
import { ttStorage } from "@common/utilities/context.ts";
import { createContainer, findContainer } from "@common/utilities/dom/containers.ts";
import { checkDevice, elementBuilder, getHashParameters } from "@common/utilities/dom/dom.ts";
import { createCheckbox } from "@common/utilities/dom/elements/checkbox/checkbox.ts";
import { createStatistics } from "@common/utilities/dom/filters.ts";
import type { StatisticsResult } from "@common/utilities/dom/filters.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";
import { filters, settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";

function initialiseListener() {
	new MutationObserver(addFilter).observe(findElement(".content-wrapper"), { childList: true });
}

async function addFilter() {
	const device = await checkDevice();

	if (findContainer("Bounty Filter")) return;
	await requireElement(".bounties-list > li > ul > li .reward");
	const { options } = createContainer("Bounty Filter", {
		previousElement: findElement(".bounties-wrap .bounties-total"),
		onlyHeader: true,
		applyRounding: false,
	});
	const minLevelInput = elementBuilder({
		type: "input",
		attributes: {
			type: "number",
			min: "1",
			max: "100",
		},
	});
	const maxLevelInput = elementBuilder({
		type: "input",
		attributes: {
			type: "number",
			min: "0",
			max: "100",
		},
	});
	const cbHideUnavailable = createCheckbox({ description: "Hide Unavailable" });
	options.appendChild(cbHideUnavailable.element);
	options.appendChild(minLevelInput);
	options.appendChild(
		elementBuilder({
			type: "span",
			text: "Min Level",
		}),
	);
	options.appendChild(maxLevelInput);
	options.appendChild(
		elementBuilder({
			type: "span",
			text: "Max Level",
		}),
	);
	let statistics: StatisticsResult;
	if (!device.mobile && !device.tablet) {
		statistics = createStatistics("rows", true, true);
		findElement(".title .text", options.parentElement!).appendChild(statistics.element);
	}

	// Setup saved filters
	minLevelInput.value = filters.bounties.minLevel.toString();
	maxLevelInput.value = filters.bounties.maxLevel.toString();
	cbHideUnavailable.setChecked(filters.bounties.hideUnavailable);

	minLevelInput.addEventListener("input", filterListing);
	maxLevelInput.addEventListener("input", filterListing);
	cbHideUnavailable.onChange(filterListing);
	await filterListing();

	async function filterListing() {
		// Get the set filters
		const tempMinLevel = parseInt(minLevelInput.value);
		const minLevel = tempMinLevel >= 1 && tempMinLevel <= 100 ? tempMinLevel : 1;
		minLevelInput.value = minLevelInput.value === "" ? "" : minLevel.toString();

		const tempMaxLevel = parseInt(maxLevelInput.value);
		const maxLevel = tempMaxLevel < 100 && tempMaxLevel > 0 ? tempMaxLevel : 100;
		maxLevelInput.value = maxLevelInput.value === "" ? "" : maxLevel.toString();
		const hideUnavailable = cbHideUnavailable.isChecked();

		// Save the filters
		await ttStorage.change({
			filters: {
				bounties: {
					minLevel,
					maxLevel,
					hideUnavailable,
				},
			},
		});

		const list = findElement(".bounties-list");
		for (const bounty of findAllElements(":scope > li[data-id]", list)) {
			const level = parseInt(findElement(".level", bounty).lastChild!.textContent!);
			if (minLevel > 1 && level < minLevel) {
				hideBounty(bounty);
				continue;
			}
			if (maxLevel > 0 && level > maxLevel) {
				hideBounty(bounty);
				continue;
			}
			if (hideUnavailable && findElement(".user-red-status, .user-blue-status", bounty, true)) {
				hideBounty(bounty);
				continue;
			}

			showBounty(bounty);
		}

		list.classList.add("tt-filtered");
		if (!device.mobile && !device.tablet)
			statistics.updateStatistics(
				findAllElements(".bounties-list > li[data-id]:not(.tt-hidden)").length,
				findAllElements(".bounties-list > li[data-id]").length,
				findElement(".title .text", options.parentElement!),
			);
		triggerCustomListener(EVENT_CHANNELS.FILTER_APPLIED, { filter: "Bounty Filter" });

		function hideBounty(bounty: Element) {
			bounty.classList.add("tt-hidden");

			if (bounty.nextElementSibling?.classList.contains("tt-stats-estimate")) {
				bounty.nextElementSibling.classList.add("tt-hidden");
			}
		}

		function showBounty(bounty: Element) {
			bounty.classList.remove("tt-hidden");

			if (bounty.nextElementSibling?.classList.contains("tt-stats-estimate")) {
				bounty.nextElementSibling.classList.remove("tt-hidden");
			}
		}
	}
}

export default class BountyFilterFeature extends Feature {
	constructor() {
		super("Bounty Filter", "bounties");
	}

	override isEnabled() {
		return settings.pages.bounties.filter;
	}

	override initialise() {
		initialiseListener();
	}

	override async execute() {
		const params = getHashParameters();
		if (params.has("p") && params.get("p") !== "main") return;

		await addFilter();
	}

	override storageKeys() {
		return ["settings.pages.bounties.filter"];
	}
}
