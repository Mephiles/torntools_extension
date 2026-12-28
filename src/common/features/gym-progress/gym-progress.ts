import "./gym-progress.css";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement, requireElementOptionally } from "@common/utilities/dom/requires.ts";
import { convertToNumber, dropDecimals, formatNumber } from "@common/utilities/formatting.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";

async function addProgress() {
	const gymNotification = await requireElement("#gymroot [class*='notificationText__']");
	const gymGoals = [
		200, 500, 1000, 2000, 2750, 3000, 3500, 4000, 6000, 7000, 8000, 11000, 12420, 18000, 18100, 24140, 31260, 36610, 46640, 56520, 67775, 84535, 106305,
	];

	const currentGym = await requireElementOptionally("[class*='gymButton_'][class*='inProgress_']");
	if (!currentGym) return;

	const categoryElement = currentGym.parentElement!;
	const categoryElementIndex = Array.from(categoryElement.parentElement!.children).indexOf(categoryElement);

	const currentGymIndex = Array.from(currentGym.parentElement!.children).indexOf(currentGym);
	const index = categoryElementIndex * 8 + currentGymIndex - 1;

	const percentage = convertToNumber(findElement("[class*='percentage_']", currentGym).textContent);
	let goal = gymGoals[index];
	if (hasAPIData() && userdata.perks.job.some((perk) => perk.includes("gym experience"))) goal = goal / 1.3;

	const stat = dropDecimals(goal * (percentage / 100));
	if (!stat || !goal) return;

	gymNotification.closest("[class*='notification__']")!.classList.add("tt-modified");
	gymNotification.appendChild(
		elementBuilder({
			type: "p",
			class: "tt-gym-energy-progress",
			text: "Estimated Energy progress: ",
			children: [elementBuilder({ type: "span", text: `${formatNumber(stat)}/${formatNumber(goal)}E.` })],
		}),
	);
}

export default class GymProgressFeature extends Feature {
	constructor() {
		super("Gym Progress", "gym");
	}

	override isEnabled() {
		return settings.pages.gym.progress;
	}

	override async execute() {
		await addProgress();
	}

	override storageKeys() {
		return ["settings.pages.gym.progress"];
	}
}
