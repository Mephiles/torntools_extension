import { bypassOutsideLinkConfirm } from "@common/features/no-outside-link-alert/outside-link-alert";

// noinspection JSUnusedGlobalSymbols
export default defineUnlistedScript(() => {
	bypassOutsideLinkConfirm(window);
});
