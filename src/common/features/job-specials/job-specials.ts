import "./job-specials.css";
import { createContainer, findContainer } from "@common/utilities/dom/containers.ts";
import { elementBuilder, getHashParameters, mobile } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { applyPlural } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { COMPANY_INFORMATION, getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";

async function addListener() {
	addCustomListener(EVENT_CHANNELS.COMPANY_EMPLOYEES_PAGE, showSpecials);
}

async function showSpecials() {
	if (findContainer("Job Specials")) return;
	await requireElement(".content-wrapper .company-details");

	const { content } = createContainer("Job Specials", {
		previousElement: findElement(".company-details-wrap"),
		spacer: true,
	});

	const companyType = findElement(".details-wrap ul.info .m-title .m-show:not(.arrow-left)").textContent.trim();
	const companyInfo = COMPANY_INFORMATION[companyType];

	for (const stars of [1, 3, 5, 7, 10] as const) {
		let name: string, cost: string, effect: string;
		const special = companyInfo[stars];
		if (special) {
			name = special.name;
			cost = special.cost;
			effect = special.effect;
		} else {
			name = "No Special";
			cost = "N/A";
			effect = "";
		}

		let costText: string;
		if (cost === "Passive" || cost === "N/A") costText = cost;
		else costText = `${cost} job point${applyPlural(parseInt(cost))}`;

		if (!mobile) {
			content.appendChild(
				elementBuilder({
					type: "div",
					class: "tt-company-info-wrap",
					children: [
						elementBuilder({ type: "div", class: "heading", text: `${name} (${stars}★)` }),
						elementBuilder({ type: "hr", class: "first-hr" }),
						elementBuilder({ type: "div", text: costText }),
						elementBuilder({ type: "hr", class: "second-hr" }),
						elementBuilder({ type: "div", text: effect }),
					],
				}),
			);
		} else {
			content.appendChild(
				elementBuilder({
					type: "tr",
					class: "tt-company-info-wrap",
					children: [
						elementBuilder({
							type: "div",
							class: "heading",
							children: [elementBuilder({ type: "div", text: name }), elementBuilder({ type: "div", text: `(${stars}★)` })],
						}),
						elementBuilder({ type: "div", text: costText }),
						elementBuilder({ type: "div", text: effect }),
					],
				}),
			);
		}
	}
}

export default class JobSpecialsFeature extends Feature {
	constructor() {
		super("Job Specials", "joblist");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.joblist.specials;
	}

	override async initialise() {
		await addListener();
	}

	override async execute() {
		const params = getHashParameters();
		if (params.get("p") !== "corpinfo") return;

		await showSpecials();
	}

	override storageKeys() {
		return ["settings.pages.joblist.specials"];
	}
}
