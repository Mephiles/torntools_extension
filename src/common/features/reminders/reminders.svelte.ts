import { hasAPIData } from "@common/utilities/connections/api.ts";
import { checkDevice } from "@common/utilities/dom/dom.ts";
import { findElement, findElementWithText } from "@common/utilities/dom/find-elements.ts";
import { requireSidebar } from "@common/utilities/dom/requires.ts";
import { settings, storageListeners } from "@common/utilities/storage/database.ts";
import { isPageWithSidebar } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { mount } from "svelte";
import { REMINDERS } from "./reminder-list.ts";
import RemindersBox from "./reminders-box.svelte";

export interface ResolvedReminder {
	name: string;
	group?: string;
	url?: string;
	finished: boolean;
	ignored?: boolean;
	title?: string | null;
}

function resolveReminders(): ResolvedReminder[] {
	return REMINDERS.map<ResolvedReminder | null>((reminder) => {
		if (!reminder.enabled()) return null;

		const finished = reminder.finished();
		if (!settings.scripts.reminders.finished && finished) return null;

		const ignored = reminder.ignored?.();
		if (!settings.scripts.reminders.ignored && ignored) return null;

		const title = reminder.title?.() ?? null;

		return {
			name: reminder.name,
			group: reminder.group,
			url: reminder.url,
			finished,
			ignored,
			title,
		};
	})
		.filter((r) => r !== null)
		.sort((a, b) => {
			const groupA = (a.group ?? a.name).toUpperCase();
			const groupB = (b.group ?? b.name).toUpperCase();

			if (groupA !== groupB) return groupA.localeCompare(groupB);
			return a.name.toUpperCase().localeCompare(b.name.toUpperCase());
		});
}

let reminders = $state<ResolvedReminder[]>([]);
let remindersBox: unknown;

async function startFeature() {
	updateReminders();

	if (remindersBox) return;

	await requireSidebar();

	const previousElement = findElementWithText("h2", "Areas").closest("[class*='sidebar-block_']") ?? findElement("#sidebar [class*='userInformation___']");

	remindersBox = mount(RemindersBox, {
		target: previousElement.parentElement!,
		anchor: previousElement.nextSibling!,
		props: {
			get reminders() {
				return reminders;
			},
		},
	});
}

function updateReminders() {
	reminders = resolveReminders();
}

function initialiseListeners() {
	storageListeners.settings.push(updateReminders);
	storageListeners.userdata.push(updateReminders);
	storageListeners.companydata.push(updateReminders);
}

export default class RemindersFeature extends Feature {
	constructor() {
		super("Reminders", "sidebar");
	}

	override precondition() {
		return isPageWithSidebar();
	}

	override async requirements() {
		if (!(await checkDevice()).hasSidebar) return "Not supported without sidebar!";

		if (!hasAPIData()) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.scripts.reminders.show;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		await startFeature();
	}

	override storageKeys() {
		return ["settings.scripts.reminders.show", "settings.scripts.reminders.finished"];
	}
}
