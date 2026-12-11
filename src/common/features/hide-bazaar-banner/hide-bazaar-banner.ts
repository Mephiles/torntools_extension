import { hasAPIData } from "@common/utilities/connections/api";
import { getSearchParameters } from "@common/utilities/dom/dom";
import { settings } from "@common/utilities/storage/database";
import { getUserDetails } from "@common/utilities/torn";
import { ExecutionTiming, Feature } from "@features/feature";
import styles from "./hide-bazaar-banner.module.css";

function applyHidingClass() {
	const bazaarUserId = parseInt(getSearchParameters().get("userId") ?? "");
	const details = getUserDetails();
	const isOwnBazaar = "error" in details || bazaarUserId === details.id;

	document.documentElement.classList.toggle(styles.hideBanner, !isOwnBazaar);
}

export default class HideBazaarBannerFeature extends Feature {
	constructor() {
		super("Hide Bazaar Banner", "bazaar", ExecutionTiming.IMMEDIATELY);
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";
		return true;
	}

	override isEnabled() {
		return settings.pages.bazaar.hideBanner;
	}

	override execute() {
		applyHidingClass();
	}

	override storageKeys() {
		return ["settings.pages.bazaar.hideBanner"];
	}

	override requiresScreenInformation(): boolean {
		return false;
	}
}
