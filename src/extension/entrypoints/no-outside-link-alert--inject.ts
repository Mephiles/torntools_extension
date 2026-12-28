import { bypassOutsideLinkConfirm } from "@common/features/no-outside-link-alert/outside-link-alert.ts";

// noinspection JSUnusedGlobalSymbols
export default defineUnlistedScript(() => {
	bypassOutsideLinkConfirm(window);
});
