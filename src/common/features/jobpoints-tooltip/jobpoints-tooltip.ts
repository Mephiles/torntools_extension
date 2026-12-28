import { hasAPIData } from "@common/utilities/connections/api.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement, requireSidebar } from "@common/utilities/dom/requires.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { isPageWithSidebar } from "@common/utilities/torn.ts";
import { sleep } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

async function addJobPointsTooltip() {
	await requireSidebar();

	const jobIcon = await requireElement("#sidebarroot [class*='status-icons__'] a[href*='/job'], #sidebarroot [class*='statusIcons__'] a[href*='/job']");
	jobIcon.addEventListener("mouseover", tooltipListener);
}

async function tooltipListener() {
	const jobId = userdata.job?.type === "job" ? userdata.job.name.toLowerCase() : userdata.job!.type_id;
	const allJobPoints = getAllJobPoints();

	const jobPoints = jobId in allJobPoints ? allJobPoints[jobId] : 0;

	await sleep(200); // Tooltip transition duration from one icon's tooltip information to another icon's tooltip information

	const tooltipEl = await requireElement("body > div[id][data-floating-ui-portal] [class*='tooltip__']");

	const tooltipBodyEl = findElement("p", tooltipEl);
	const tooltipBodyText = tooltipBodyEl.textContent;

	// Race condition
	// Check if the tooltip is still of Company or City Job
	if (
		!tooltipBodyEl.previousElementSibling ||
		(tooltipBodyEl.previousElementSibling.textContent !== "Company" && tooltipBodyEl.previousElementSibling.textContent !== "Job")
	)
		return;

	const lastParenthesisIndex = tooltipBodyText.lastIndexOf(")");
	const pointsText = ` - ${formatNumber(jobPoints)} points`;

	if (tooltipBodyText.includes(pointsText)) return;

	if (lastParenthesisIndex > -1)
		tooltipBodyEl.textContent = tooltipBodyText.slice(0, lastParenthesisIndex) + pointsText + tooltipBodyText.slice(lastParenthesisIndex);
	else tooltipBodyEl.insertAdjacentText("beforeend", pointsText);
}

interface AllJobPoints {
	[jobOrCompanyId: string | number]: number;
}

function getAllJobPoints(): AllJobPoints {
	const response = userdata.jobpoints;

	const jobPoints: AllJobPoints = { ...response.jobs };
	response.companies.forEach((c) => (jobPoints[c.company.id] = c.points));

	return jobPoints;
}

export default class JobPointsTooltipFeature extends Feature {
	constructor() {
		super("Job Points Tooltip", "sidebar");
	}

	override precondition() {
		return isPageWithSidebar();
	}

	override async requirements() {
		if (!hasAPIData() || !settings.apiUsage.user.jobpoints) return "No API access.";
		else if (!userdata.job) return "Currently you don't have a job.";

		return true;
	}

	override isEnabled() {
		return settings.pages.sidebar.showJobPointsToolTip;
	}

	override async execute() {
		await addJobPointsTooltip();
	}

	override storageKeys() {
		return ["settings.pages.sidebar.showJobPointsToolTip"];
	}
}
