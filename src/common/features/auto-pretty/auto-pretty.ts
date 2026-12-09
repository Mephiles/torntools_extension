import { findAllElements } from "@common/utilities/dom/find-elements";
import { settings } from "@common/utilities/storage/database";

export function loadAPIPretty() {
	if (!settings.pages.api.autoPretty) return;

	findAllElements<HTMLInputElement>("input[value=pretty]").forEach((p) => (p.checked = true));
}
