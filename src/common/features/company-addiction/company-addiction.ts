import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { addInformationSection, checkDevice, elementBuilder, showInformationSection } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireSidebar } from "@common/utilities/dom/requires.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { getUserDetails, isPageWithSidebar, LINKS } from "@common/utilities/torn.ts";
import { getTimeUntilNextJobUpdate } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";
import type { CompanyEmployeesResponse, UserCompany } from "tornapi-typescript";

async function showCompanyAddictionLevel() {
	await requireSidebar();

	removeCompanyAddictionLevel();
	await addInformationSection();
	showInformationSection();

	const addiction = await getCompanyAddiction();
	if (!addiction) return;

	const companyAddictionElement = elementBuilder({ type: "span", dataset: { addiction } });

	companyAddictionElement.textContent = addiction.toString();

	findElement(".tt-sidebar-information").appendChild(
		elementBuilder({
			type: "section",
			id: "companyAddictionLevel",
			children: [elementBuilder({ type: "a", class: "title", text: "Company Addiction: ", href: LINKS.companyEmployees }), companyAddictionElement],
			style: { order: "4" },
		}),
	);
}

async function getCompanyAddiction() {
	if (ttCache.hasValue("company", "addiction")) {
		return ttCache.get<number>("company", "addiction");
	} else {
		const details = getUserDetails();
		if ("error" in details) return;

		const { id } = details;
		const company_id = (userdata.job as UserCompany).id;

		const response = await fetchData<CompanyEmployeesResponse>("tornv2", {
			section: "company",
			id: company_id,
			selections: ["employees"],
			silent: true,
		});

		const employee = response.employees.find((e) => e.id === id);
		if (!employee || !("effectiveness" in employee)) return 0;

		const addiction = employee.effectiveness.addiction;

		ttCache.set({ addiction: addiction }, getTimeUntilNextJobUpdate(), "company");

		return addiction;
	}
}

function removeCompanyAddictionLevel() {
	findElement("#companyAddictionLevel", true)?.remove();
}

export default class CompanyAddictionFeature extends Feature {
	constructor() {
		super("Company Addiction Level", "sidebar");
	}

	override precondition() {
		return isPageWithSidebar();
	}

	override async requirements() {
		if (!hasAPIData()) return "No API access.";
		else if (userdata.job === null) return "You need to have a company job.";
		else if (userdata.job.type === "job") return "City jobs do not have addiction effects.";
		else if (userdata.job.position === "Director") return "Company directors do not have addiction.";
		else if (!(await checkDevice()).hasSidebar) return "Not supported on mobiles or tablets!";

		return true;
	}

	override isEnabled() {
		return settings.pages.sidebar.companyAddictionLevel;
	}

	override async execute() {
		await showCompanyAddictionLevel();
	}

	override storageKeys() {
		return ["settings.pages.sidebar.companyAddictionLevel", "userdata.job.id"];
	}
}
