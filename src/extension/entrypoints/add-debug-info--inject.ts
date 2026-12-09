import type { JQuery } from "@common/utilities/type-helper";

declare const $: (selector: string) => JQuery;

// noinspection JSUnusedGlobalSymbols
export default defineUnlistedScript(() => {
	$("#editor-wrapper .editor-content.mce-content-body").keyup();
});
