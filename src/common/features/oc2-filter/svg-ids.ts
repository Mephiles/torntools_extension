import { findAllElements } from "@common/utilities/dom/find-elements.ts";

/**
 * Torn gives every crime row's reward SVGs the same ids. Firefox resolves `url(#id)` to the first
 * match in the document and won't paint a referenced element that sits in a `display:none` subtree,
 * so hiding a row blanked the icons of every other row sharing its ids. Renaming the hidden row's
 * ids (and the references to them) keeps it self-contained.
 */
export function uniquifyRowSvgIds(row: HTMLElement, prefix: string): void {
	const renamed = new Map<string, string>();
	for (const element of findAllElements("svg [id]", row)) {
		renamed.set(element.id, `${prefix}${element.id}`);
		element.id = `${prefix}${element.id}`;
	}

	if (!renamed.size) return;

	for (const element of findAllElements("*", row)) {
		for (const { name, value } of Array.from(element.attributes)) {
			const rewritten = remapUrlReferences(value, renamed);
			if (rewritten !== value) element.setAttribute(name, rewritten);
		}
	}
}

/** Replaces whole `url(#id)` references only, so ids prefixed by other ids are left alone. */
export function remapUrlReferences(value: string, ids: Map<string, string>): string {
	if (!value.includes("url(#")) return value;

	for (const [from, to] of ids) {
		value = value.replaceAll(`url(#${from})`, `url(#${to})`);
	}

	return value;
}
