import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { PHBoldInfo } from "@common/utilities/icons/phosphor-icons.ts";
import { getUUID } from "@common/utilities/utilities.ts";

interface InfoIconOptions {
	description: string;
	class?: string;
}

export interface InfoIconObject {
	element: HTMLElement;
	id: string;
}

export function createInfoIcon(options: InfoIconOptions): InfoIconObject {
	const id = getUUID();

	const element = elementBuilder({
		id,
		type: "i",
		class: options.class,
		children: [PHBoldInfo()],
		attributes: { title: options.description },
		style: { height: "12px" },
	});

	return {
		element,
		id,
	};
}
