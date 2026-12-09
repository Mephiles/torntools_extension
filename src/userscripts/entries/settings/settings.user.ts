import { setTTStorage } from "@common/utilities/context";
import { elementBuilder } from "@common/utilities/dom/dom";
import { findElement } from "@common/utilities/dom/find-elements";
import { requireElementOptionally } from "@common/utilities/dom/requires";
import { ttCache } from "@common/utilities/storage/cache";
import { loadDatabase, setFilters } from "@common/utilities/storage/database";
import type { DatabaseFilters } from "@common/utilities/storage/database";
import { DEFAULT_STORAGE, getDefaultStorage } from "@common/utilities/storage/default-database";
import { registerCoreUserscriptContext } from "@userscripts/runtime/context/script-core-context";
import { registerNetworkUserscriptContext } from "@userscripts/runtime/context/script-network-context";
import { PDAScriptStorage, SharedSettingsScriptStorage, TTScriptStorage } from "@userscripts/runtime/script-storage";
import { isPDA } from "@userscripts/utils/script-utils";
import { mount } from "svelte";
import SettingsPage from "./settings-page.svelte";

(async () => {
	if (findElement("#tt-userscript-settings-root", true)) return;

	const wrapper = await requireElementOptionally(".content-wrapper");
	if (!wrapper) return;

	registerCoreUserscriptContext();
	registerNetworkUserscriptContext();

	const storage = isPDA() ? new PDAScriptStorage() : new TTScriptStorage("tt_settings");
	setTTStorage(new SharedSettingsScriptStorage(storage));
	// Populates the `settings`/`api` exports so shared code (e.g. the API fetcher) can read them.
	await loadDatabase();
	ttCache.cache = (await storage.get("cache")) ?? {};

	const defaultFilters = getDefaultStorage(DEFAULT_STORAGE.filters) as DatabaseFilters;
	const storedFilters = (await storage.get("filters")) as Partial<DatabaseFilters> | undefined;
	setFilters({ ...defaultFilters, ...storedFilters, containers: { ...defaultFilters.containers, ...storedFilters?.containers } });

	const root = elementBuilder({ type: "div", id: "tt-userscript-settings-root", class: "mt10" });
	wrapper.insertAdjacentElement("beforeend", root);

	mount(SettingsPage, { target: root });
})();
