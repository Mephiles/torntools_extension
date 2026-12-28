import { ttStorage } from "@common/utilities/context.ts";
import { elementBuilder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { camelCase } from "@common/utilities/formatting.ts";
import { PHFillCaretDown } from "@common/utilities/icons/phosphor-icons.ts";
import { filters } from "@common/utilities/storage/database.ts";
import styles from "@common/utilities/dom/components/container/container.module.css";

export type ContainerPosition = { parentElement: Element } | { nextElement: Element } | { previousElement: Element } | { defaultPosition: true };

export type ContainerOptions = {
	id: string;
	class: string | (string | null | undefined)[];
	showHeader: boolean;
	onlyHeader: boolean;
	collapsible: boolean;
	applyRounding: boolean;
	spacer: boolean;
	contentBackground: boolean;
	allowDragging: boolean;
	flexContainer: boolean;
	compact: boolean;
	alwaysContent: boolean;
	filter: boolean;
	resetStyles: boolean;
} & ContainerPosition;

interface Container {
	container: HTMLElement;
	content: HTMLElement;
	options: HTMLElement;
	collapsed: boolean;
}

export function createContainer(
	title: string,
	partialOptions: Partial<ContainerOptions> & ContainerPosition & { showHeader: false },
): Omit<Container, "options">;
export function createContainer(
	title: string,
	partialOptions: Partial<ContainerOptions> & ContainerPosition & { onlyHeader: true },
): Omit<Container, "content">;
export function createContainer(title: string, partialOptions: Partial<ContainerOptions> & ContainerPosition): Container;
export function createContainer(
	title: string,
	partialOptions: Partial<ContainerOptions> & ContainerPosition,
): Container | Omit<Container, "content"> | Omit<Container, "options"> {
	const options: ContainerOptions = {
		id: camelCase(title),
		class: [],
		showHeader: true,
		onlyHeader: false,
		collapsible: true,
		applyRounding: true,
		spacer: false,
		contentBackground: true,
		allowDragging: false,
		flexContainer: false,
		compact: false,
		alwaysContent: false,
		filter: false,
		resetStyles: false,
		...partialOptions,
	};
	if (options.onlyHeader) options.collapsible = false;

	const { container, collapsed } = _createContainer(title, options);

	let parentElement: Element;
	if ("parentElement" in options) parentElement = options.parentElement;
	else if ("nextElement" in options) parentElement = options.nextElement.parentElement!;
	else if ("previousElement" in options) parentElement = options.previousElement.parentElement!;
	else parentElement = findElement(".content-wrapper");

	if ("nextElement" in options) parentElement.insertBefore(container, options.nextElement);
	else if ("previousElement" in options) parentElement.insertBefore(container, options.previousElement.nextSibling);
	else parentElement.appendChild(container);

	if (options.onlyHeader) {
		return { container, options: findElement(".options", container), collapsed };
	}
	if (!options.showHeader) {
		return { container, content: findElement(":scope > main", container), collapsed };
	}

	return { container, content: findElement(":scope > main", container), options: findElement(".options", container), collapsed };

	function _createContainer(title: string, options: ContainerOptions) {
		findElement(`#${options.id}`, true)?.remove();

		const containerClasses = ["tt-container", styles.container];
		if (options.collapsible) containerClasses.push("collapsible", styles.collapsible);
		if (options.applyRounding) containerClasses.push("rounding", styles.rounding);
		if (options.spacer) containerClasses.push("spacer", styles.spacer);
		if (options.compact) containerClasses.push("compact", styles.compact);
		if (options.alwaysContent) containerClasses.push("always-content", styles.alwaysContent);
		if (options.class) {
			let classes: string[];
			if (typeof options.class === "string") classes = options.class.split(" ").filter((c) => !!c);
			else classes = options.class.filter((c): c is string => !!c);

			containerClasses.push(...classes);
		}
		if (options.filter) containerClasses.push("tt-filter");
		if (options.resetStyles) containerClasses.push("reset-styles");

		const mainClasses: string[] = [];
		if (options.contentBackground) mainClasses.push("background", styles.background);
		if (options.flexContainer) mainClasses.push("t-flex");

		containerClasses.push("tt-theme-background");
		const container = elementBuilder({ type: "div", class: containerClasses.join(" "), id: options.id });

		const collapsed: boolean = options.onlyHeader || (options.collapsible && (options.id in filters.containers ? filters.containers[options.id] : false));

		if (options.showHeader) {
			container.appendChild(
				elementBuilder({
					type: "div",
					class: ["title", styles.title, collapsed ? "collapsed" : null, collapsed ? styles.collapsed : null],
					children: [
						elementBuilder({ type: "div", class: ["text", styles.text], text: title }),
						elementBuilder({ type: "div", class: ["options", styles.options] }),
						options.collapsible ? PHFillCaretDown({ class: "icon" }) : null,
					],
				}),
			);
		}
		if (!options.onlyHeader) {
			container.appendChild(elementBuilder({ type: "main", class: mainClasses }));
		}

		if (options.collapsible && options.showHeader) {
			findElement(".title", container).addEventListener("click", async () => {
				const titleElement = findElement(".title", container);
				// The scoped name drives the styling, the unscoped one is the public state.
				titleElement.classList.toggle("collapsed");
				titleElement.classList.toggle(styles.collapsed);

				await ttStorage.change({ filters: { containers: { [options.id]: titleElement.classList.contains("collapsed") } } });
			});
		}
		if (options.allowDragging) {
			const content = findElement(":scope > main", container);
			content.addEventListener("dragover", (event) => event.preventDefault());
			content.addEventListener("drop", (event) => {
				if (findElement(".temp.item, .temp.quick-item", content, true)) findElement(".temp.item, .temp.quick-item", content).classList.remove("temp");

				// Firefox opens new tab when dropping item
				event.preventDefault();
				(event as DragEvent).dataTransfer?.clearData();
			});
		}

		return { container, collapsed };
	}
}

interface FindContainerOptions {
	id: string;
	selector: undefined | string;
}

export function findContainer(title: string, partialOptions: Partial<FindContainerOptions> = {}): HTMLElement | null {
	const options: FindContainerOptions = {
		id: camelCase(title),
		selector: undefined,
		...partialOptions,
	};

	if (!options.id) return null;

	const container = findElement(`#${options.id}`, true);
	if (!container) return null;

	if (options.selector) return findElement(options.selector, container, true);
	else return container;
}

export function removeContainer(title: string, partialOptions: Partial<FindContainerOptions> = {}): void {
	const container = findContainer(title, partialOptions);
	if (!container) return;

	container.remove();
}
