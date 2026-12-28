import "./preference-settings.css";
import { changeAPIKey } from "@common/utilities/connections/torn-api/api-key.ts";
import { createContainer } from "@common/utilities/dom/containers.ts";
import { elementBuilder, getHashParameters, getSearchParameters } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { api } from "@common/utilities/storage/database.ts";
import { Feature } from "@features/feature.ts";

async function executeFeature() {
	const searchParams = getSearchParameters();
	if (searchParams.get("torntools") === "connect") connectRedirect();

	showContainer();

	function showContainer() {
		const { options } = createContainer("TornTools - Settings", { id: "tt-settings-container", defaultPosition: true, onlyHeader: true, class: "mt10" });

		options.appendChild(
			elementBuilder({
				type: "a",
				class: "preference-button",
				text: "Settings",
				href: browser.runtime.getURL("/options.html"),
				attributes: { target: "_blank" },
			}),
		);

		const connectButton = elementBuilder({ type: "a", class: "preference-button", text: "Connect", id: "connect-torntools" });
		options.appendChild(connectButton);

		if (api.torn.key) {
			connectButton.setAttribute("disabled", "");
			connectButton.removeAttribute("href");
			connectButton.textContent = "Connected!";
		} else {
			handleKeyView(connectButton);
			findAllElements("#prefs-tab-menu .headers > li").forEach((item) => item.addEventListener("click", () => handleKeyView(connectButton)));
		}
	}

	function isViewingKeys() {
		const tab = getHashParameters().get("tab");

		return tab === "api" || tab === "api?";
	}

	function handleKeyView(connectButton: HTMLAnchorElement) {
		if (isViewingKeys()) {
			requireElement("[class*='api___']").then(async (apiContainer) => {
				await requireElement("li[class*='keyRow___']", { parent: apiContainer });

				const keyRow = findAllElements("li[class*='keyRow___']", apiContainer).find(
					(element) => !findElement("[class*='name___']", element).textContent,
				);
				const defaultKey = keyRow ? findElement<HTMLInputElement>("input", keyRow).value : undefined;

				connectButton.textContent = "Connect";
				connectButton.classList.remove("tt-hidden");

				if (defaultKey) {
					// oxlint-disable-next-line prefer-add-event-listener onclick replaces the handler instead of stacking duplicates
					connectButton.onclick = () => updateKey(defaultKey);
					connectButton.removeAttribute("href");
					connectButton.setAttribute("title", "Connect using the default key.");
				} else {
					connectButton.href = "preferences.php?torntools=connect#tab=api?&step=addNewKey&title=TornTools&type=3";
					connectButton.setAttribute("title", "Connect with a newly generated API key.");
				}
			});
		} else {
			connectButton.classList.add("tt-hidden");
		}
	}

	function updateKey(key: string) {
		const connectButton = findElement("#connect-torntools");

		changeAPIKey(key).then(() => {
			connectButton.setAttribute("disabled", "");
			connectButton.textContent = "Connected!";
			connectButton.removeAttribute("href");
		});
	}

	function connectRedirect() {
		requireElement<HTMLInputElement>("[id^='key-popup-']").then((input) => updateKey(input.value));
	}
}

export default class PreferenceSettingsFeature extends Feature {
	constructor() {
		super("Preference Settings", "preferences");
	}

	override isEnabled() {
		return true;
	}

	override async execute() {
		await executeFeature();
	}
}
