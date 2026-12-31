import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { checkAPIPermission } from "@common/utilities/connections/torn-api/api-key.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { createContainer, removeContainer } from "@common/utilities/dom/containers.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { api } from "@common/utilities/storage/database.ts";
import { TORNTOOLS_PRIVACY_POLICY } from "@common/utilities/torn.ts";
import { noop } from "@common/utilities/utilities.ts";
import { isPDA } from "@userscripts/utils/script-utils.ts";
import type { UserBasicResponse } from "tornapi-typescript";
import styles from "./script-fetch.module.css";

export const PDA_KEY = "###PDA-APIKEY###";
const STORAGE_LOCATION = "tt_scripts_key";

export async function requiresAPIKey() {
	if (isPDA()) {
		await setKey(PDA_KEY);
		return;
	}

	if (api.torn.key) {
		if (!api.torn.owner) {
			const owner = await loadOwner(api.torn.key);
			await ttStorage.change({ api: { torn: { owner } } });
			api.torn.owner = owner;
		}
		return;
	}

	const storageKey = localStorage.getItem(STORAGE_LOCATION);
	if (storageKey) {
		await setKey(storageKey);
		return;
	}

	const titleElement = await requireElement(".content-title, [class*='appHeaderWrapper___']");

	return new Promise<void>((resolve) => {
		const { options } = createContainer("TornTools Userscript - API Key", {
			previousElement: titleElement,
			onlyHeader: true,
			class: "mb10",
		});

		const keyInput = elementBuilder({ type: "input", class: styles.keyField });

		options.append(
			elementBuilder({
				type: "button",
				class: ["preference-button", styles.keyField],
				text: "Save",
				events: {
					async click() {
						const key = keyInput.value;
						const validation = await checkAPIPermission(key);

						if (validation.access) {
							localStorage.setItem(STORAGE_LOCATION, key);
							removeContainer("TornTools Userscript - API Key");
							setKey(key, validation.id).then(() => resolve());
						} else {
							window.alert("Not a valid key or not enough permissions (limited access).");
						}
					},
				},
			}),
			keyInput,
			elementBuilder({
				type: "a",
				class: styles.privacyNote,
				href: TORNTOOLS_PRIVACY_POLICY,
				text: "Privacy policy",
				attributes: { target: "_blank", rel: "noopener noreferrer" },
			}),
		);
	});
}

export function optionalAPIKey() {
	requiresAPIKey().then(noop, noop);
}

async function setKey(key: string, id?: number) {
	const owner = typeof id === "number" ? await cacheOwner(key, id) : await loadOwner(key);
	await ttStorage.change({ api: { torn: { key, owner } } });
	api.torn.key = key;
	api.torn.owner = owner;
}

async function cacheOwner(key: string, id: number) {
	const cacheKey = await hashKey(key);
	ttCache.setIndefinite({ [cacheKey]: id }, "api-key-owner");
	return id;
}

async function loadOwner(key: string): Promise<number | null> {
	const cacheKey = await hashKey(key);
	const cached = ttCache.get<number>("api-key-owner", cacheKey);
	if (cached !== undefined) return cached;

	try {
		const data = await fetchData<UserBasicResponse>("tornv2", { section: "user", selections: ["basic"], key, silent: true });
		ttCache.setIndefinite({ [cacheKey]: data.profile.id }, "api-key-owner");
		return data.profile.id;
	} catch (error) {
		logger.warn("Couldn't load the API key owner.", error);
		return null;
	}
}

async function hashKey(key: string) {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
	return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
