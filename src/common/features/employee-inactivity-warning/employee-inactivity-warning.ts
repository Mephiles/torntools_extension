import "./employee-inactivity-warning.css";
import { isOwnCompany } from "@common/pages/company-page.ts";
import { findAllElements } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";

let lastActionState: boolean;

function addListener() {
	addCustomListener(EVENT_CHANNELS.COMPANY_EMPLOYEES_PAGE, () => addWarning(true));
	addCustomListener(EVENT_CHANNELS.FEATURE_ENABLED, async ({ name }) => {
		if (name !== "Last Action") return;

		lastActionState = true;
		await addWarning(true);
	});
	addCustomListener(EVENT_CHANNELS.FEATURE_RELOADED, async ({ name }) => {
		if (name !== "Last Action") return;

		lastActionState = true;
		await addWarning(true);
	});
}

async function addWarning(force: boolean | undefined) {
	if (!force || !lastActionState) return;

	await requireElement(".employee-list-wrap .employee-list > li + .tt-last-action, .employees-wrap .employees-list > li + .tt-last-action");

	for (const row of findAllElements(".employee-list-wrap .employee-list > li, .employees-wrap .employees-list > li")) {
		if (!row.nextElementSibling!.classList.contains("tt-last-action")) continue;

		const days = parseInt((row.nextElementSibling as HTMLElement).dataset.days!);

		for (const warning of settings.employeeInactivityWarning) {
			if (warning.days === null || days < warning.days) continue;

			row.style.setProperty("--tt-inactive-background", warning.color);
			row.classList.add("tt-inactive");
		}
	}
}

export default class EmployeeInactivityWarningFeature extends Feature {
	constructor() {
		super("Employee Inactivity Warning", "companies");
	}

	override isEnabled(): boolean {
		return !!settings.employeeInactivityWarning.filter((warning) => warning.days !== null).length;
	}

	override initialise() {
		lastActionState = isOwnCompany ? settings.scripts.lastAction.companyOwn : settings.scripts.lastAction.companyOther;
		addListener();
	}

	override async execute() {
		await addWarning(false);
	}

	override async reload() {
		await addWarning(true);
	}

	override storageKeys(): string[] {
		return ["settings.employeeInactivityWarning"];
	}
}
