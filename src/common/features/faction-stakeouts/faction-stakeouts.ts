import "./faction-stakeouts.css";
import { getFactionSubpage, isDestroyed, isInternalFaction, readFactionDetails } from "@common/pages/factions-page.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { createContainer } from "@common/utilities/dom/containers.ts";
import { elementBuilder, getSearchParameters } from "@common/utilities/dom/dom.ts";
import { createCheckbox } from "@common/utilities/dom/elements/checkbox/checkbox.ts";
import { createTextbox } from "@common/utilities/dom/elements/textbox/textbox.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { factionStakeouts, settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { pushUniqueById } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.FACTION_INFO, displayBox);
}

async function displayBox() {
	if (isInternalFaction && getFactionSubpage() !== "info") return;

	const { container, content } = createContainer("Faction Stakeout", {
		class: "mt10",
		nextElement: await requireElement(".faction-info-wrap"),
	});
	isDestroyed().then((destroyed) => {
		if (destroyed) container.classList.add("mb10");
	});

	const details = await readFactionDetails();
	if (!details) throw new Error("Faction ID could not be found.");

	const factionId = details.id;
	const existingStakeout = factionStakeouts.list.find((e) => e.id === factionId);

	const checkbox = createCheckbox({ description: "Stakeout this faction." });
	checkbox.setChecked(!!existingStakeout);
	checkbox.onChange(() => {
		if (checkbox.isChecked()) {
			ttStorage.update("factionStakeouts", (factionStakeouts) => {
				pushUniqueById(factionStakeouts.list, {
					id: factionId,
					order: Date.now(),
					alerts: { chainReaches: false, memberCountDrops: false, rankedWarStarts: false, inRaid: false, inTerritoryWar: false },
					info: {
						name: String(factionId),
						chain: 0,
						respect: 1,
						members: { current: 0, maximum: 0 },
						rankedWar: false,
						raid: false,
						territoryWar: false,
					},
				});
			});

			alertsWrap.classList.remove("tt-hidden");
		} else {
			ttStorage.update("factionStakeouts", (factionStakeouts) => {
				factionStakeouts.list = factionStakeouts.list.filter((e) => e.id !== factionId);
			});

			alertsWrap.classList.add("tt-hidden");
			findAllElements<HTMLInputElement>("input[type='text'], input[type='number']", content).forEach((input) => (input.value = ""));
			findAllElements<HTMLInputElement>("input[type='checkbox']", content).forEach((input) => (input.checked = false));
		}
	});
	content.appendChild(checkbox.element);

	const chainReaches = createTextbox({ description: { before: "chain reaches" }, type: "text", attributes: { min: "1" }, style: { width: "100px" } });
	chainReaches.onChange(() => {
		ttStorage.update("factionStakeouts", (factionStakeouts) => {
			const entry = factionStakeouts.list.find((e) => e.id === factionId);
			if (!entry) return;

			let value: number | false = parseInt(chainReaches.getValue());
			if (Number.isNaN(value) || value < 0) value = false;

			entry.alerts.chainReaches = value;
		});
	});

	const memberCountDrops = createTextbox({
		description: { before: "member count drops below", after: "members" },
		type: "number",
		attributes: { min: "1" },
	});
	memberCountDrops.onChange(() => {
		ttStorage.update("factionStakeouts", (factionStakeouts) => {
			const entry = factionStakeouts.list.find((e) => e.id === factionId);
			if (!entry) return;

			entry.alerts.memberCountDrops = parseInt(memberCountDrops.getValue()) || false;
		});
	});

	const rankedWarStarts = createCheckbox({ description: "ranked war" });
	rankedWarStarts.onChange(() => {
		ttStorage.update("factionStakeouts", (factionStakeouts) => {
			const entry = factionStakeouts.list.find((e) => e.id === factionId);
			if (!entry) return;

			entry.alerts.rankedWarStarts = rankedWarStarts.isChecked();
		});
	});

	const inRaid = createCheckbox({ description: "raid" });
	inRaid.onChange(() => {
		ttStorage.update("factionStakeouts", (factionStakeouts) => {
			const entry = factionStakeouts.list.find((e) => e.id === factionId);
			if (!entry) return;

			entry.alerts.inRaid = inRaid.isChecked();
		});
	});

	const inTerritoryWar = createCheckbox({ description: "territory war" });
	inTerritoryWar.onChange(() => {
		ttStorage.update("factionStakeouts", (factionStakeouts) => {
			const entry = factionStakeouts.list.find((e) => e.id === factionId);
			if (!entry) return;

			entry.alerts.inTerritoryWar = inTerritoryWar.isChecked();
		});
	});

	const alertsWrap = elementBuilder({
		type: "div",
		class: "alerts-wrap",
		children: [
			createAlertSection("General", [chainReaches.element, memberCountDrops.element]),
			createAlertSection("Wars", [rankedWarStarts.element, inRaid.element, inTerritoryWar.element]),
		],
	});

	if (existingStakeout) {
		chainReaches.setNumberValue(existingStakeout.alerts.chainReaches || "");
		memberCountDrops.setNumberValue(existingStakeout.alerts.memberCountDrops || "");
		rankedWarStarts.setChecked(existingStakeout.alerts.rankedWarStarts);
		inRaid.setChecked(existingStakeout.alerts.inRaid);
		inTerritoryWar.setChecked(existingStakeout.alerts.inTerritoryWar);
	} else {
		alertsWrap.classList.add("tt-hidden");
	}

	content.appendChild(alertsWrap);

	function createAlertSection(title: string, elements: Element[]) {
		return elementBuilder({
			type: "div",
			class: "alerts",
			children: [elementBuilder({ type: "strong", text: title }), ...elements],
		});
	}
}

export default class FactionStakeoutsFeature extends Feature {
	constructor() {
		super("Faction Stakeouts", "faction");
	}

	override precondition() {
		return getPageStatus().access && (isInternalFaction || getSearchParameters().get("step") === "profile");
	}

	override isEnabled() {
		return settings.pages.faction.stakeout;
	}

	override initialise() {
		if (isInternalFaction) {
			initialiseListeners();
		}
	}

	override async execute() {
		if (isInternalFaction && !findElement(".faction-description", true)) return;

		await displayBox();
	}

	override storageKeys() {
		return ["settings.pages.faction.stakeout"];
	}
}
