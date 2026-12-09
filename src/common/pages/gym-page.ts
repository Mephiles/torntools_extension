import { logger } from "@common/utilities/logging/logger";
import { EVENT_CHANNELS, triggerCustomListener } from "@common/utils/functions/events";
import { findElement } from "@common/utils/functions/find-elements.ts";
import { addFetchListener } from "@common/utils/functions/listeners";
import { requireDOMContentLoaded, requireElement } from "@common/utils/functions/requires";

const STATS: { [stat: string]: number } = {};

export async function setupGymPage() {
	await requireDOMContentLoaded();

	addFetchListener(({ detail: { page, json, fetch } }) => {
		if (page === "gym") {
			const params = new URL(fetch.url).searchParams;
			const step = params.get("step");

			if (json && step === "getInitialGymInfo") {
				for (const stat in json.stats) {
					STATS[stat] = parseInt(json.stats[stat].value.replaceAll(",", ""));
				}

				requireElement("[class*='skeletonWrapper___']", { invert: true }).then(() => {
					triggerCustomListener(EVENT_CHANNELS.GYM_LOAD, { stats: STATS });
				});
			} else if (json && step === "train") {
				if (!json.success) return;

				STATS[json.stat.name] = parseInt(json.stat.newValue.replaceAll(",", ""));

				triggerCustomListener(EVENT_CHANNELS.GYM_TRAIN, { stats: STATS });
			} else if (step === "changeGym") {
				if (!json?.success) return;

				const gymId = parseInt(fetch.body.gymID);

				requireElement(`#gymroot img[class*='logo_'][src$='/${gymId}.png']`).then(() => {
					triggerCustomListener(EVENT_CHANNELS.GYM__CHANGE_GYM, { gymId });
				});
			}
		}
	});

	findElement("#gymroot").addEventListener("click", (event) => {
		const target = event.target as Element;
		if (target.tagName !== "BUTTON" || (target.textContent !== "BACK TO GYM" && target.textContent !== "Cancel")) return;

		triggerGymLoadFromDOM();
	});

	triggerGymLoadFromDOM();
}

function triggerGymLoadFromDOM() {
	new Promise<void>(async (resolve) => {
		for (const stat of ["strength", "defense", "speed", "dexterity"]) {
			const el = await requireElement(`div[class*='gymContent_'] li[class*='${stat}_'] span[class*='propertyValue_']`);

			STATS[stat] = parseInt(el.textContent.replaceAll(",", ""));
		}

		triggerCustomListener(EVENT_CHANNELS.GYM_LOAD, { stats: STATS });
		resolve();
	}).catch(logger.debug);
}
