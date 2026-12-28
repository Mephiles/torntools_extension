import "./employee-effectiveness.css";
import { isOwnCompany } from "@common/pages/company-page.ts";
import { getHashParameters, isElement } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

let observer: MutationObserver | undefined;

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.COMPANY_EMPLOYEES_PAGE, showEffectiveness);
}

async function startFeature() {
	await showEffectiveness();

	observer?.disconnect();

	observer = new MutationObserver((mutations) => {
		const firstAdditionMutation = mutations.find((x) => x.addedNodes.length);
		if (!isElement(firstAdditionMutation?.target)) return;

		if (firstAdditionMutation.target.matches("#employees.employees")) showEffectiveness();
	});
	observer.observe(await requireElement(".company-wrap > .manage-company"), { childList: true, subtree: true });
}

async function showEffectiveness() {
	if (getHashParameters().get("option") !== "employees") return;

	const list = await requireElement(".employee-list");

	for (const row of findAllElements(".effectiveness[data-multipliers]", list)) {
		const multipliers: number[] = JSON.parse(row.dataset.multipliers!) || [];
		const reduction = multipliers.filter((multiplier) => multiplier < 0).reduce((a, b) => a + b, 0) * -1;

		const element = findElement(".effectiveness-value", row);

		if (reduction < settings.pages.companies.employeeEffectiveness) {
			element.classList.remove("tt-employee-effectiveness"); // Live reload
			continue;
		}

		element.classList.add("tt-employee-effectiveness");
	}
}

export default class EmployeeEffectivenessFeature extends Feature {
	constructor() {
		super("Employee Effectiveness", "companies");
	}

	override precondition() {
		return getPageStatus().access && isOwnCompany;
	}

	override isEnabled() {
		return !!settings.pages.companies.employeeEffectiveness;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys() {
		return ["settings.pages.companies.employeeEffectiveness"];
	}
}
