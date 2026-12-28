import "./fold-faction-infobox.css";
import { getFactionSubpage, isDestroyed, isInternalFaction } from "@common/pages/factions-page.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { getSearchParameters } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { PHFillCaretDown, PHFillCaretRight } from "@common/utilities/icons/phosphor-icons.ts";
import { filters, settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.FACTION_INFO, foldInfobox);
	addCustomListener(EVENT_CHANNELS.FACTION_MAIN, foldInfobox);
}

async function startFeature() {
	if (isInternalFaction && !findElement(".faction-description, .members-list, .announcement", true)) return;
	if (!isInternalFaction && (await isDestroyed())) return;

	await foldInfobox();
}

async function foldInfobox() {
	let title: Element;
	let description: Element | null;
	let key: string;

	if (isInternalFaction) {
		if (getFactionSubpage() === "info") {
			title = await requireElement(".faction-title");
			description = findElement(".faction-description", true);
			key = "faction_description_fold";
		} else {
			title = await requireElement("#faction-main [data-title='announcement'][role='heading']");
			description = title.nextElementSibling;
			key = "faction_announcement_fold";
		}
	} else {
		title = await requireElement(".faction-title");
		description = findElement(".faction-description", true);
		key = "faction_description_fold";
	}
	if (!title || !description || !key) return;
	if (title.classList.contains("tt-foldable-infobox")) return;

	title.classList.add("tt-foldable-infobox");
	description.classList.add("tt-foldable");

	const arrow = PHFillCaretRight({ class: "tt-collapse-infobox", size: "15px" });

	title.appendChild(arrow);

	fold(filters.containers[key] ?? false);

	if (!title.classList.contains(`tt-${key}`)) {
		title.classList.add(`tt-${key}`);
		title.addEventListener("click", () => fold(null));
	}

	function fold(state: boolean | null) {
		if (!description) return;

		if (state === null) {
			state = description.classList.toggle("folded");
		} else description.classList.toggle("folded", state);

		if (state) {
			arrow.innerHTML = PHFillCaretRight().innerHTML;
			title.classList.add("folded");
		} else {
			arrow.innerHTML = PHFillCaretDown().innerHTML;
			title.classList.remove("folded");
		}

		ttStorage.change({ filters: { containers: { [key]: state } } });
	}
}

export default class FoldFactionInfoboxFeature extends Feature {
	constructor() {
		super("Fold Infobox", "faction");
	}

	override precondition() {
		return getPageStatus().access && (isInternalFaction || getSearchParameters().get("step") === "profile");
	}

	override isEnabled() {
		return settings.pages.faction.foldableInfobox;
	}

	override initialise() {
		if (isInternalFaction) {
			initialiseListeners();
		}
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys() {
		return ["settings.pages.faction.foldableInfobox"];
	}
}
