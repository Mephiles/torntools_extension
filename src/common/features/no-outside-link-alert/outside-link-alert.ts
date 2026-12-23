export function shouldBypassOutsideLinkConfirm(message?: string) {
	return !message || message.includes("This link leads outside");
}

export function bypassOutsideLinkConfirm(pageWindow: Window) {
	const originalConfirm = pageWindow.confirm;

	pageWindow.confirm = (message?: string) => {
		if (shouldBypassOutsideLinkConfirm(message)) return true;

		return originalConfirm(message);
	};
}
