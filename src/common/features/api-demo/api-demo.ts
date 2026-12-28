import { settings } from "@common/utilities/storage/database.ts";

export function loadAPIDemo() {
	if (!settings.pages.api.autoDemo || location.hash) return;

	location.hash = "#demo";
}
