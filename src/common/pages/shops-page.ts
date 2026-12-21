import { getSearchParameters } from "@common/utilities/dom/dom.ts";

export function isRecyclingCenter() {
	return getSearchParameters().get("step") === "recyclingcenter";
}
