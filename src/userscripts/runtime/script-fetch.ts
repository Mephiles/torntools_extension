import { checkAPIPermission } from "@common/utilities/connections/torn-api/api-key.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { createContainer, removeContainer } from "@common/utilities/dom/containers.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { api } from "@common/utilities/storage/database.ts";
import { TORNTOOLS_PRIVACY_POLICY } from "@common/utilities/torn.ts";
import { noop } from "@common/utilities/utilities.ts";
import { isPDA } from "@userscripts/utils/script-utils.ts";
import styles from "./script-fetch.module.css";

export const PDA_KEY = "###PDA-APIKEY###";
const STORAGE_LOCATION = "tt_scripts_key";

export async function requiresAPIKey() {
	if (isPDA()) {
		await setKey(PDA_KEY);
		return;
	}

	if (api.torn.key) return;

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
							setKey(key).then(() => resolve());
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

async function setKey(key: string) {
	await ttStorage.change({ api: { torn: { key } } });
	api.torn.key = key;
}
