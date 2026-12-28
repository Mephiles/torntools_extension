import { bypassOutsideLinkConfirm } from "@common/features/no-outside-link-alert/outside-link-alert.ts";
import { registerScriptInjector } from "@common/utilities/context.ts";

export function registerNoOutsideLinkAlertInjector() {
	registerScriptInjector({
		injectNoOutsideLinkAlert: () => bypassOutsideLinkConfirm(unsafeWindow),
	});
}
