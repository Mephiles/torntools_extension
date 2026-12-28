import "./checkbox-duo.css";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { createCheckbox } from "@common/utilities/dom/elements/checkbox/checkbox.ts";
import { PHBoldArrowDown, PHBoldArrowUp } from "@common/utilities/icons/phosphor-icons.ts";
import { getUUID } from "@common/utilities/utilities.ts";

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

	function setValue(value: "yes" | "no" | "both" | "none") {
		yesCheckbox.setChecked(value === "yes" || value === "both");
		noCheckbox.setChecked(value === "no" || value === "both");
	}

	function getValue() {
		const yes = yesCheckbox.isChecked();
		const no = noCheckbox.isChecked();

		if (yes && no) return "both";
		else if (yes) return "yes";
		else if (no) return "no";
		else return "none";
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
