import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import styles from "./hide-casino-games.module.css";

function hideCasinoGames() {
	const msg = findElement(".msg.right-round");
	if (!findElement(`.${styles.ttMsg}`, msg, true)) {
		msg.appendChild(
			elementBuilder({
				type: "div",
				children: [
					elementBuilder({
						type: "span",
						class: styles.ttMsg,
						text: "Some games have been removed by TornTools. They can be re-enabled in TornTools' settings.",
					}),
				],
			}),
		);
	}
	findAllElements(`.games-list .${styles.ttHiddenGame}`).forEach((game) => {
		game.parentElement!.classList.remove(styles.ttHiddenParent);
		game.remove();
	});

	for (const gameClass of settings.hideCasinoGames) {
		const game = findElement(`.${gameClass}`);

		game.parentElement!.classList.add(styles.ttHiddenParent);
		game.classList.add(styles.ttHiddenGame);
		game.insertAdjacentElement(
			"beforebegin",
			elementBuilder({
				type: "div",
				class: styles.ttHiddenGame,
				children: [elementBuilder({ type: "b", text: "• REMOVED •" })],
			}),
		);
	}
}

export default class HideCasinoGamesFeature extends Feature {
	constructor() {
		super("Hide Casino Games", "casino");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return !!settings.hideCasinoGames.length;
	}

	override execute() {
		hideCasinoGames();
	}

	override storageKeys() {
		return ["settings.hideCasinoGames"];
	}
}
