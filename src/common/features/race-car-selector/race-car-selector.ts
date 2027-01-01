import { TRACKS } from "@common/pages/racing-page.ts";
import type { TrackData } from "@common/pages/racing-page.ts";
import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { PHFillCaretDown, PHFillCaretRight } from "@common/utilities/icons/phosphor-icons.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { getPageStatus } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import { findRecommendedCar, findTrackNamedCar, getRecommendedModelCars } from "@features/race-car-selector/car-ranking.ts";
import { getUpgradeCatalog } from "@features/race-car-selector/racing-catalog.ts";
import type { UserRaceCarDetails } from "tornapi-typescript";
import styles from "./race-car-selector.module.css";

const CUSTOM_RACES: Record<number, string> = {};

function initialiseListeners() {
	addCustomListener(EVENT_CHANNELS.RACING__CUSTOM_RACES__LIST, () => {
		const list = findElement(".events-list", true);
		if (!list) return;

		new MutationObserver(() => {
			const activeRow = findElement(".active-row", list, true);
			if (!activeRow) return;

			const trackElement = findElement(".track", activeRow);
			const track = trackElement.childNodes[0].textContent!.trim();

			const joinLinkElement = findElement<HTMLAnchorElement>("a[step-value='chooseRacingCar']", activeRow, true);
			if (joinLinkElement) {
				const joinParams = new URL(joinLinkElement.href).searchParams;
				const id = parseInt(joinParams.get("id")!);

				CUSTOM_RACES[id] = track;
			}

			const passwordForm = findElement(".join-password-form", activeRow, true);
			if (passwordForm) {
				const idInput = findElement("input[name='id']", passwordForm);
				const id = parseInt(idInput.getAttribute("value")!);

				CUSTOM_RACES[id] = track;
			}
		}).observe(list, { subtree: true, attributes: true, attributeFilter: ["class"] });
	});
	addCustomListener(EVENT_CHANNELS.RACING__SELECT_CAR_CUSTOM, async ({ id }) => {
		const trackName = CUSTOM_RACES[id];

		await selectCar(TRACKS.find(({ name }) => name.toLowerCase() === trackName?.toLowerCase()));
	});
	addCustomListener(EVENT_CHANNELS.RACING__SELECT_CAR_CUSTOM_CREATED, ({ trackId }) => selectCar(TRACKS.find(({ id }) => id === trackId)));
	addCustomListener(EVENT_CHANNELS.RACING__CHANGE_CAR, async () => {
		const trackElement = findElement(".enlisted-btn-wrap", true);
		const trackName = trackElement?.textContent.split("-")?.[0].trim();

		await selectCar(TRACKS.find(({ name }) => name.toLowerCase() === trackName?.toLowerCase()));
	});
}

async function pickRecommendedCar(cars: UserRaceCarDetails[], trackName: string): Promise<UserRaceCarDetails | undefined> {
	if (getRecommendedModelCars(cars, trackName).length) {
		const catalog = await getUpgradeCatalog();
		const recommended = findRecommendedCar(cars, trackName, catalog);
		if (recommended) return recommended;
	}

	return findTrackNamedCar(cars, trackName);
}

let lockId = 0;

async function selectCar(track: TrackData | undefined) {
	findElement(`.${styles.preferredCar}`, true)?.remove();

	if (!track) return;

	const carId: number | undefined = settings.pages.racing.trackCars[track.id];
	if (carId === 0) return; // never auto-select for this track

	const currentLockId = ++lockId;

	const activeCars = (userdata.enlistedcars ?? []).filter((car) => !car.is_removed);
	const preferredCar = carId === undefined ? undefined : activeCars.find(({ id }) => id === carId);

	let car = preferredCar;
	let label = "Use your preferred car for this race";

	if (!car) {
		const recommended = await pickRecommendedCar(activeCars, track.name);
		if (!recommended) return;

		car = recommended;
		label = "Use recommended car for this race";
	}

	if (lockId !== currentLockId) return;

	const joinAction = findElement<HTMLAnchorElement>(".btn-action-joinRace", true);

	let url: URL;
	let clickListener: ((event: PointerEvent) => void) | undefined;

	if (joinAction) {
		// We are joining a race.
		url = new URL(joinAction.href);
		url.searchParams.set("carID", String(car.id));

		const password = joinAction.getAttribute("password-value");
		if (password) {
			clickListener = (event) => {
				event.preventDefault();

				joinPasswordProtectedRace(url, password);
			};
		}
	} else {
		// We are changing the car of the race we joined earlier.
		url = new URL(`${location.origin}/page.php?sid=racing&tab=cars&section=changeRacingCar&step=changeRacingCar&id=${car.id}`);
	}

	const preferredButton = elementBuilder({
		type: "a",
		text: label,
		class: [styles.preferredCar, "btn-action-joinRace"],
		href: url.href,
		events: { click: clickListener },
	});

	findElement(".enlist-wrap").insertAdjacentElement("afterbegin", preferredButton);
	preferredButton.scrollIntoView({ behavior: "smooth", block: "center" });

	if (preferredCar) hideEnlistedCars();
}

async function joinPasswordProtectedRace(baseLink: URL, password: string) {
	const body = new URLSearchParams();
	body.set("password", password);

	const params: Record<string, string> = { sid: "racing" };
	baseLink.searchParams.forEach((value, name) => {
		if (name !== "rfcv") params[name] = value;
	});

	try {
		return await fetchData("torn_direct", { action: "page.php", method: "POST", body, params });
	} catch (cause) {
		logger.error("Failed to join race with preferred car.", cause);
	}
}

function hideEnlistedCars() {
	const wrapper = findElement(".enlist-wrap", true);
	if (!wrapper) return;

	const title = findElement(".title-black:has(+ .enlist:last-child)", wrapper);
	let icon = PHFillCaretRight();

	title.addEventListener("click", () => {
		const newState = wrapper.classList.toggle(styles.shown);

		const newIcon = newState ? PHFillCaretDown() : PHFillCaretRight();
		icon.replaceWith(newIcon);
		icon = newIcon;
	});
	title.appendChild(icon);

	wrapper.classList.add(styles.carSelected);
}

export default class RaceCarSelectorFeature extends Feature {
	constructor() {
		super("Race Car Selector", "racing");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override requirements() {
		if (!hasAPIData() || !settings.apiUsage.user.enlistedcars) return "No API access.";

		return true;
	}

	override isEnabled() {
		return settings.pages.racing.carSelector;
	}

	override initialise() {
		initialiseListeners();
	}

	override storageKeys() {
		return ["settings.pages.racing.carSelector"];
	}
}
