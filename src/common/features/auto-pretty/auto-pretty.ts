import { findAllElements } from "@common/utilities/dom/find-elements.ts";
import { settings } from "@common/utilities/storage/database.ts";

export function loadAPIPretty() {
	if (!settings.pages.api.autoPretty) return;

	findAllElements<HTMLInputElement>("input[value=pretty]").forEach((p) => (p.checked = true));
}
