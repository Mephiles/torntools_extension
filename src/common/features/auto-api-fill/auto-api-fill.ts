import { hasAPIData } from "@common/utilities/connections/api.ts";
import { executeScript } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { api, settings } from "@common/utilities/storage/database.ts";

export function loadAutoAPIFill() {
	if (!hasAPIData()) return;
	if (!settings.pages.api.autoFillKey) return;

	const input = findElement<HTMLInputElement>("#api_key", true);
	if (!input || input.value) return;

	input.value = api.torn.key!;
	executeScript(browser.runtime.getURL("/api-key-focus--inject.js"));
}
