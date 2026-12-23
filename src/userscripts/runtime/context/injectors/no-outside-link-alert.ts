import { bypassOutsideLinkConfirm } from "@common/features/no-outside-link-alert/outside-link-alert";
import { registerScriptInjector } from "@common/utilities/context";

export function registerNoOutsideLinkAlertInjector() {
	registerScriptInjector({
		injectNoOutsideLinkAlert: () => bypassOutsideLinkConfirm(unsafeWindow),
	});
}
