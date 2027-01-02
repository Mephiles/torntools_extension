import "./checkbox-duo.css";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { createCheckbox } from "@common/utilities/dom/elements/checkbox/checkbox.ts";
import { PHBoldArrowDown, PHBoldArrowUp } from "@common/utilities/icons/phosphor-icons.ts";
import { getUUID } from "@common/utilities/utilities.ts";

export enum DuoCheckboxValue {
	BOTH = "both",
	YES = "yes",
	NO = "no",
	NONE = "none",
}

interface CheckboxDuoOptions {
	description: string;
	id: string;
	indicator: "icon" | "text";
}

export function createCheckboxDuo(partialOptions: Partial<CheckboxDuoOptions> = {}) {
	const options: CheckboxDuoOptions = {
		description: "",
		id: getUUID(),
		indicator: "text",
		...partialOptions,
	};

	let isHTML: boolean, descriptionYes: string | Node, descriptionNo: string | Node;
	switch (options.indicator) {
		case "icon":
			isHTML = true;
			descriptionYes = PHBoldArrowUp();
			descriptionNo = PHBoldArrowDown();
			break;
		default:
			isHTML = false;
			descriptionYes = "Y:";
			descriptionNo = "N:";
			break;
	}

	const yesCheckbox = createCheckbox({ description: descriptionYes, isHTML, reverseLabel: true, class: "duo-yes" });
	const noCheckbox = createCheckbox({ description: descriptionNo, isHTML, reverseLabel: true, class: "duo-no" });

	const checkboxWrapper = elementBuilder({
		type: "div",
		class: "tt-checkbox-duo",
		children: [yesCheckbox.element, noCheckbox.element, elementBuilder({ type: "label", text: options.description })],
		events: {
			click(event) {
				event.stopPropagation();
			},
		},
	});

	function setValue(value: DuoCheckboxValue) {
		yesCheckbox.setChecked(value === DuoCheckboxValue.YES || value === DuoCheckboxValue.BOTH);
		noCheckbox.setChecked(value === DuoCheckboxValue.NO || value === DuoCheckboxValue.BOTH);
	}

	function getValue(): DuoCheckboxValue {
		const yes = yesCheckbox.isChecked();
		const no = noCheckbox.isChecked();

		if (yes && no) return DuoCheckboxValue.BOTH;
		else if (yes) return DuoCheckboxValue.YES;
		else if (no) return DuoCheckboxValue.NO;
		else return DuoCheckboxValue.NONE;
	}

	function onChange(callback: () => void) {
		yesCheckbox.onChange(callback);
		noCheckbox.onChange(callback);
	}

	function dispose() {
		yesCheckbox.dispose();
		noCheckbox.dispose();
	}

	return {
		element: checkboxWrapper,
		setValue,
		getValue,
		onChange,
		dispose,
	};
}
