import { DEFAULT_RUNTIME_INFORMATION } from "@common/utilities/context-interfaces.ts";
import { RUNTIME_INFORMATION, setRuntimeInformation } from "@common/utilities/context.ts";

// noinspection JSUnusedGlobalSymbols
export default defineUnlistedScript(() => {
	setRuntimeInformation(DEFAULT_RUNTIME_INFORMATION);
	const infoWindow = RUNTIME_INFORMATION.getWindow();
	if (typeof infoWindow.xhrSendAdjustments === "undefined") infoWindow.xhrSendAdjustments = {};

	function getParams(body: string) {
		const params: { [key: string]: string } = {};

		for (const param of body.split("&")) {
			const split = param.split("=");

			params[split[0]] = split[1];
		}

		return params;
	}

	function paramsToBody(params: { [key: string]: string | number }) {
		const _params = [];

		for (const key in params) {
			_params.push(`${key}=${params[key]}`);
		}

		return _params.join("&");
	}

	infoWindow.xhrSendAdjustments.noconfirm_items = (_xhr, body) => {
		if (!body) return body;

		const { step, action, confirm } = getParams(body);
		if (step !== "actionForm" || action !== "equip" || confirm === "1") return body;

		return paramsToBody({
			...getParams(body),
			confirm: 1,
		});
	};
});
