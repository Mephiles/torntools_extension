import { getHashParameters } from "@common/utilities/dom/dom";
import { requireElement } from "@common/utilities/dom/requires";
import { EVENT_CHANNELS, triggerCustomListener } from "@common/utils/functions/events";

export function setupHospitalPage() {
	window.addEventListener("hashchange", (e) => {
		const oldHash = new URL(e.oldURL).hash || "#";
		const newHash = new URL(e.newURL).hash || "#";
		const oldStart = getHashParameters(oldHash).get("start");
		const newStart = getHashParameters(newHash).get("start");
		if (oldStart !== newStart) {
			requireElement(".user-info-list-wrap .last .ajax-preloader").then(() => {
				requireElement(".user-info-list-wrap .last #iconTray li").then(() => {
					triggerCustomListener(EVENT_CHANNELS.HOSPITAL_SWITCH_PAGE);
				});
			});
		}
	});
}
