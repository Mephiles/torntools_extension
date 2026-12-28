import { findElement } from "@common/utilities/dom/find-elements.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus, isFlying } from "@common/utilities/torn.ts";
import { Feature } from "@features/feature.ts";
import styles from "./clean-flight.module.css";

async function addCleanFlight() {
	findElement("#travel-root", true)?.classList.add(styles.cleanFlight);
}

export default class CleanFlightFeature extends Feature {
	constructor() {
		super("Clean Flight", "travel");
	}

	override precondition() {
		return getPageStatus().access && isFlying();
	}

	override isEnabled() {
		return settings.pages.travel.cleanFlight;
	}

	override async execute() {
		await addCleanFlight();
	}

	override storageKeys() {
		return ["settings.pages.travel.cleanFlight"];
	}
}
