import "./age-to-words.css";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { applyPlural, convertToNumber } from "@common/utilities/formatting.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { calculateDatePeriod, TO_MILLIS } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";

async function addWords() {
	const boxValue = await requireElement(".box-info.age .box-value");

	const ageDiv = findElement(".box-info.age");
	findElement(".box-name", ageDiv).classList.add("tt-hidden");
	const age = convertToNumber(boxValue.textContent);

	const now = new Date();
	const signupDate = new Date(now.getTime() - age * TO_MILLIS.DAYS);

	const { years, months, days } = calculateDatePeriod(signupDate, now);

	const parts = [
		years > 0 ? `${years} year${applyPlural(years)}` : "",
		months > 0 ? `${months} month${applyPlural(months)}` : "",
		days > 0 ? `${days} day${applyPlural(days)}` : "",
	];

	findElement(".block-value", ageDiv).insertAdjacentElement("afterend", elementBuilder({ type: "div", text: parts.join(" "), class: "tt-age-text" }));
	findElement(".block-value", ageDiv).insertAdjacentElement("afterend", elementBuilder("br"));
}

export default class AgeToWordsFeature extends Feature {
	constructor() {
		super("Age to Words", "profile");
	}

	override isEnabled() {
		return settings.pages.profile.ageToWords;
	}

	override async execute() {
		await addWords();
	}

	override storageKeys() {
		return ["settings.pages.profile.ageToWords"];
	}
}
