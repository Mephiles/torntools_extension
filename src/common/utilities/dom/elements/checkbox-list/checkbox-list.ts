import "./checkbox-list.css";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { createCheckbox } from "@common/utilities/dom/elements/checkbox/checkbox.ts";
import type { CheckboxObject } from "@common/utilities/dom/elements/checkbox/checkbox.ts";
import { createInfoIcon } from "@common/utilities/dom/elements/info-icon/info-icon.ts";

interface CheckboxListOptions {
	items: { id: string | number; description: string; info?: string }[];
	orientation: "column" | "row";
	reverseLabel: boolean;
	useId: boolean;
}

export function createCheckboxList(partialOptions: Partial<CheckboxListOptions>) {
	const options: CheckboxListOptions = {
		items: [],
		orientation: "column",
		reverseLabel: false,
		useId: false,
		...partialOptions,
	};

	let selectedIds: { [key: string]: boolean } = {};
	const checkboxes: { [key: string]: CheckboxObject } = {};
	let selectionChangeCallback: (() => void) | undefined;

	for (const item of options.items) {
		const tooltip = item.info ? createInfoIcon({ description: item.info, class: "checkbox-information" }) : undefined;

		const checkbox = options.useId
			? createCheckbox({ description: item.description, reverseLabel: options.reverseLabel, id: item.id.toString(), describedBy: tooltip?.id })
			: createCheckbox({ description: item.description, reverseLabel: options.reverseLabel, describedBy: tooltip?.id });

		if (tooltip) {
			checkbox.element.appendChild(tooltip.element);
		}

		checkbox.onChange(() => {
			if (checkbox.isChecked()) {
				selectedIds[item.id] = true;
			} else {
				delete selectedIds[item.id];
			}

			if (selectionChangeCallback) {
				selectionChangeCallback();
			}
		});
		checkboxes[item.id] = checkbox;
	}

	const checkboxWrapper = elementBuilder({
		type: "div",
		class: ["tt-checkbox-list-wrapper", options.orientation === "row" ? "tt-checkbox-list-row" : "tt-checkbox-list-column"].join(" "),
		children: Object.values(checkboxes).map((checkbox) => checkbox.element),
	});

	function setSelections(selectedItemIds: string[]) {
		selectedIds = selectedItemIds.reduce((object: { [key: string]: boolean }, id) => {
			object[id] = true;
			return object;
		}, {});

		for (const id in checkboxes) {
			checkboxes[id].setChecked(selectedIds[id] || false);
		}
	}

	function getSelections() {
		return Object.keys(selectedIds);
	}

	function onSelectionChange(callback: () => void) {
		selectionChangeCallback = callback;
	}

	function dispose() {
		Object.values(checkboxes).forEach((checkbox) => checkbox.dispose());
		selectionChangeCallback = undefined;
	}

	return {
		element: checkboxWrapper,
		setSelections,
		getSelections,
		onSelectionChange,
		dispose,
	};
}
