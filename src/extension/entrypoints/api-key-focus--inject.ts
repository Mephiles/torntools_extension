import { findElement } from "@common/utilities/dom/find-elements";

// noinspection JSUnusedGlobalSymbols
export default defineUnlistedScript(() => {
	findElement("#api-key").dispatchEvent(new Event("focusout"));
});
