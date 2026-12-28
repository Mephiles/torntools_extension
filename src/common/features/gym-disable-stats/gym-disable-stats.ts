import "./gym-disable-stats.css";
import { ttStorage } from "@common/utilities/context.ts";
import { elementBuilder, isElement } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { filters, settings, torndata } from "@common/utilities/storage/database.ts";
import { getPageStatus, getUserBar } from "@common/utilities/torn.ts";
import { sleep } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

const GYM_STATS = ["strength", "speed", "dexterity", "defense"] as const;

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.GYM_LOAD, showCheckboxes);

	const gymTrainObserver = new MutationObserver((mutations) => {
		if (!settings.pages.gym.disableStats) return;

		for (const mutation of mutations) {
			const target = mutation.target as Element;
			const checkbox = findElement<HTMLInputElement>(".tt-stat-checkbox", target, true);
			if (!checkbox) continue;

			const classList = target.classList;
			if (!classList.contains("tt-modified")) classList.add("tt-modified");
			if (classList.contains("tt-gym-locked") !== checkbox.checked) classList.toggle("tt-gym-locked");
		}
	});

	requireElement("#gymroot ul[class*='properties_']").then((properties) => {
		gymTrainObserver.observe(properties, { attributes: true, subtree: true });
	});

	requireElement("#gymroot [class*='gym__']").then((gymRoot) => {
		new MutationObserver(async (mutations) => {
			if (!settings.pages.gym.disableStats) return;

			if (
				mutations.some((mutation) =>
					Array.from(mutation.addedNodes).some((node) => isElement(node) && node.className?.includes?.("gymContentWrapper__")),
				)
			) {
				void showCheckboxes();

				requireElement("#gymroot ul[class*='properties_']").then((properties) => {
					gymTrainObserver.observe(properties, { attributes: true, subtree: true });
				});
			}
		}).observe(gymRoot, { childList: true, subtree: true });
	});
}

async function showCheckboxes() {
	await sleep(10);

	const properties = (await requireElement("#gymroot ul[class*='properties___'] [class*='strength___']")).closest("#gymroot ul[class*='properties___']")!;

	for (const stat of findAllElements(":scope > li:not([class*='locked___']):not(.tt-modified)", properties)) {
		stat.classList.add("tt-modified");
		stat.appendChild(
			elementBuilder({
				type: "input",
				class: "tt-stat-checkbox",
				attributes: { type: "checkbox" },
				events: {
					click() {
						toggleStat(stat);
					},
				},
			}),
		);

		const name = GYM_STATS.find((s) => stat.className.includes(s));
		if (!name) continue;

		if (filters.gym[name]) toggleStat(stat, false);
	}

	function toggleStat(stat: Element, save = true) {
		const checkbox = findElement<HTMLInputElement>(".tt-stat-checkbox", stat);
		const button = findElement<HTMLButtonElement>(".torn-btn", stat);

		const isLocked = stat.classList.toggle("tt-gym-locked");

		if (isLocked) {
			button.disabled = true;
		} else {
			const input = findElement<HTMLInputElement>("input[type='text']", stat);
			const trains = Number.parseInt(input?.value ?? "", 10) || 0;
			const logo = findElement<HTMLImageElement>("#gymroot img[class*='logo_']", document, true);
			const gym = logo ? torndata.gyms?.find((item) => item.name === logo.alt) : undefined;
			const hasEnergy = !gym || getUserBar("energy")[0] >= gym.energy_cost;

			// Torn already disables the button when no trains or no energy are available; keep that state.
			if (trains > 0 && hasEnergy) button.removeAttribute("disabled");
		}
		checkbox.checked = isLocked;

		if (save) {
			const name = GYM_STATS.find((s) => stat.className.includes(s));

			if (name) ttStorage.change({ filters: { gym: { [name]: isLocked } } });
		}
	}
}

export default class GymDisableStatsFeature extends Feature {
	constructor() {
		super("Disable Stats", "gym");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.gym.disableStats;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await showCheckboxes();
	}

	override storageKeys() {
		return ["settings.pages.gym.disableStats", "filters.gym"];
	}
}
