import { settings } from "@common/utilities/storage/database";

export function loadAPIDemo() {
	if (!settings.pages.api.autoDemo || location.hash) return;

	location.hash = "#demo";
}
