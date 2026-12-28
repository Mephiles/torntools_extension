import { isOwnCompany, readCompanyDetails } from "@common/pages/company-page.ts";
import { elementBuilder, getHashParameters } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { singleFlight } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

function initialise() {
	if (!isOwnCompany) {
		addCustomListener(EVENT_CHANNELS.COMPANY_EMPLOYEES_PAGE, safeAddId);
	}
}

const safeAddId = singleFlight(addID);

async function addID() {
	if (findElement("#tt-company-id", true)) return; // Element has already been added - second check in-case feature reinjects

	const container = await requireElement(
		isOwnCompany ? "div.company-wrap > div.title-black" : "div.company-details-wrap > div.company-details > div.title-black",
	);

	const details = await readCompanyDetails();
	if (!details) throw new Error("Company ID could not be found.");

	container.appendChild(elementBuilder({ type: "span", text: ` [${details.id}]`, id: "tt-company-id" }));
}

export default class CompanyIDFeature extends Feature {
	constructor() {
		super("Company ID", "companies");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.companies.idBesideCompanyName;
	}

	override initialise() {
		initialise();
	}

	override async execute() {
		const params = getHashParameters();
		if (params.get("p") !== "corpinfo") return;

		await safeAddId();
	}

	override storageKeys() {
		return ["settings.pages.companies.idBesideCompanyName"];
	}
}
