import { elementBuilder, getHashParameters } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { CORE_TEAM } from "@common/utilities/team.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { noop } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";
import styles from "./creator-messages.module.css";

function initialiseListeners() {
	window.addEventListener("hashchange", () => {
		if (getHashParameters().get("p") !== "compose") return;

		startCreatorMessage().then(noop);
	});
}

async function startCreatorMessage() {
	const params = getHashParameters();
	if (params?.has("XID")) {
		const id = parseInt(params.get("XID")!);

		await showCreatorMessageWarning(id);
	}

	requireElement(".user-id").then((wrapper) => {
		new MutationObserver(() => {
			const userInput = findElement<HTMLInputElement>(".user-id", true);
			if (!userInput) return;

			const inputValue = userInput.value.match(/.*\[(\d+)]/);
			if (!inputValue) return;

			showCreatorMessageWarning(parseInt(inputValue[1]));
		}).observe(wrapper, { attributes: true, attributeFilter: ["class"] });
	});
}

async function showCreatorMessageWarning(id: number) {
	const warning = findElement(`.${styles.messageWarning}`, true);

	const creator = CORE_TEAM.find(({ torn }) => torn === id);
	if (!creator) {
		warning?.remove();
		return;
	} else if (warning) return;

	const mailbox = await requireElement("#mailbox-wrapper");

	mailbox.insertAdjacentElement(
		"beforebegin",
		elementBuilder({
			type: "div",
			class: styles.messageWarning,
			children: [
				elementBuilder({ type: "span", text: "You are messaging a TornTools team member. Use our publicly available channels instead." }),
				elementBuilder("br"),
				elementBuilder({
					type: "span",
					children: [
						"Both our ",
						elementBuilder({ type: "a", text: "Discord server", href: "https://discord.gg/ukyK6f6", attributes: { target: "_blank" } }),
						" and ",
						elementBuilder({
							type: "a",
							text: "forum thread",
							href: "https://www.torn.com/forums.php#/p=threads&f=67&t=16243863",
							attributes: { target: "_blank" },
						}),
						" can be used for this.",
					],
				}),
			],
		}),
	);
}

export default class CreatorMessagesFeature extends Feature {
	constructor() {
		super("Creator Messages", "messages");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return true;
	}

	override initialise() {
		initialiseListeners();
	}

	override async execute() {
		if (getHashParameters().get("p") === "compose") await startCreatorMessage();
	}
}
