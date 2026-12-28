import { getFactionSubpage, isInternalFaction } from "@common/pages/factions-page.ts";
import { hasOC1Data } from "@common/utilities/connections/api.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { checkboxesSection, createFilter } from "@common/utilities/dom/filters.ts";
import type { FilterController } from "@common/utilities/dom/filters.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { convertToNumber } from "@common/utilities/formatting.ts";
import { filters, settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";
import { uniquifyRowSvgIds } from "./svg-ids.ts";

let filter: FilterController | undefined;
let uniqueSvgIdPrefix = 0;

interface OC2FilterState {
	enabled: boolean;
	difficulty: string[];
	status: string[];
}

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.FACTION_CRIMES2, addFilterContainer);
	addCustomListener(EVENT_CHANNELS.FACTION_CRIMES2_TAB, addFilterContainer);
	addCustomListener(EVENT_CHANNELS.FACTION_CRIMES2_REFRESH, () => filter?.run());
}

async function addFilterContainer() {
	const list = await requireElement(".tt-oc2-list");
	await requireElement("[class*='loader___']", { parent: list, invert: true });

	filter?.dispose();

	const sections = [
		checkboxesSection({
			key: "difficulty",
			title: "Difficulty",
			items: Array.from({ length: 10 }, (_, i) => ({ id: String(i + 1), description: `Level ${i + 1}` })),
			defaults: (filters.oc2.difficulty ?? []).map(String),
			test: (row, difficulty) => {
				if (!difficulty.length) return true;

				const level = convertToNumber(findElement("[class*='levelValue___']", row).textContent);
				return difficulty.includes(String(level));
			},
		}),

		checkboxesSection({
			key: "status",
			title: "Crime Status",
			enabled: isCompletedCrimesTab,
			items: [
				{ id: "paid", description: "Paid" },
				{ id: "unpaid", description: "Unpaid" },
				{ id: "chain", description: "Chain" },
				{ id: "failed", description: "Failed" },
			],
			defaults: filters.oc2.status?.length ? filters.oc2.status : ["paid", "unpaid", "chain", "failed"],
			test: (row, status) => {
				if (!status.length) return true;

				const crimeStatus = getCrimeStatus(row);
				if (!crimeStatus) return true;

				return status.includes(crimeStatus);
			},
		}),
	];

	filter = createFilter<OC2FilterState>({
		rowSelector: ".tt-oc2-list > [class*='wrapper___']",
		container: {
			title: "OC Filter",
			class: "mt10 mb10",
			previousElement: findElement(".page-head-delimiter", list.parentElement!),
		},
		statisticsLabel: "crimes",
		enabled: filters.oc2.enabled,
		sections,
		onStateChange: async (state) => {
			await ttStorage.change({
				filters: { oc2: { enabled: state.enabled, difficulty: state.difficulty.map(Number), status: state.status } },
			});
		},
		preserveHeight: 175,
		presets: { key: "oc2" },
		onAfterRun: uniquifyHiddenRowSvgIds,
	});

	await filter.run();
}

function uniquifyHiddenRowSvgIds() {
	findAllElements(".tt-oc2-list > [class*='wrapper___'].tt-hidden:not([data-tt-svg-ids])").forEach((row) => {
		row.dataset.ttSvgIds = "unique";
		uniquifyRowSvgIds(row, `tt-oc-svg-${++uniqueSvgIdPrefix}-`);
	});
}

function isCompletedCrimesTab() {
	const activeTab = findElement("#faction-crimes-root [class*='buttonsContainer___'] > [class*='active___']", true);
	if (!activeTab) return false;
	return activeTab.textContent.trim().toLowerCase().includes("completed");
}

function getCrimeStatus(row: HTMLElement) {
	if (findElement('div[class*="failed"]', row, true)) return "failed";
	const successDiv = findElement('div[class*="success"]', row, true);
	if (successDiv) {
		if (findElement('span[aria-label="Paid"]', row, true)) return "paid";
		const payoutBtn = findElement('button[class*="payoutBtn"]', row, true);
		if (payoutBtn?.textContent.includes("PayOut")) return "unpaid";
		if (findElement('div[class*="nextCrimeContainer"]', row, true)) return "chain";
		return "unpaid";
	}
	return null;
}

export default class OC2FilterFeature extends Feature {
	constructor() {
		super("OC2 Filter", "faction");
	}

	override precondition() {
		return isInternalFaction;
	}

	override isEnabled() {
		return settings.pages.faction.oc2Filter;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		if (getFactionSubpage() !== "crimes") return;

		await addFilterContainer();
	}

	override storageKeys() {
		return ["settings.pages.faction.oc2Filter"];
	}

	override requirements() {
		return hasOC1Data() ? "Still on OC1." : super.requirements();
	}
}
