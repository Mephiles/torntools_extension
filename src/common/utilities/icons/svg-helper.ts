import { elementBuilder, isSVGElement } from "@common/utilities/dom/dom.ts";
import { logger } from "@common/utilities/logging/logger.ts";

export interface SvgAttributes {
	[key: string]: string | number | boolean;
}

export type SVGFactory = (attributes?: SvgAttributes) => SVGElement;

export function svgImport(svgImport: string): SVGFactory {
	if (typeof svgImport !== "string") {
		return (attributes: SvgAttributes = {}) => createFallbackElement(attributes);
	}

	if (svgImport.startsWith("data:image/svg+xml")) {
		const encodedData = svgImport.slice("data:image/svg+xml,".length);

		let svgContent: string;
		try {
			svgContent = decodeURIComponent(encodedData);
		} catch (error) {
			logger.error("Failed to decode SVG data URL", error);
			return (attributes: SvgAttributes = {}) => createFallbackElement(attributes);
		}

		return (attributes: SvgAttributes = {}) => createSvgElement(svgContent, attributes);
	}

	return (attributes: SvgAttributes = {}) => createSvgElement(svgImport, attributes);
}

function createFallbackElement(attributes: SvgAttributes): SVGElement {
	const svgNS = "http://www.w3.org/2000/svg";
	const svg = document.createElementNS(svgNS, "svg");
	svg.setAttribute("width", "24");
	svg.setAttribute("height", "24");
	svg.setAttribute("viewBox", "0 0 24 24");
	Object.entries(attributes)
		.filter(([, value]) => value !== false && value !== null && value !== undefined)
		.map(([key, value]) => svg.setAttribute(key, String(value)));

	const rect = document.createElementNS(svgNS, "rect");
	rect.setAttribute("x", "0");
	rect.setAttribute("y", "0");
	rect.setAttribute("width", "24");
	rect.setAttribute("height", "24");
	rect.setAttribute("fill", "red");
	svg.appendChild(rect);

	return svg;
}

function createSvgElement(svgContent: string, attributes: SvgAttributes = {}): SVGElement {
	const fullAttributes: SvgAttributes = {
		width: "size" in attributes ? attributes.size : "1em",
		height: "size" in attributes ? attributes.size : "1em",
		...attributes,
	};

	const template = elementBuilder({ type: "template", html: svgContent.trim() });
	const svg = template.content.firstChild;

	if (!isSVGElement(svg)) {
		return createFallbackElement(fullAttributes);
	}

	Object.entries(fullAttributes)
		.filter(([, value]) => value !== false && value !== null && value !== undefined)
		.forEach(([key, value]) => svg.setAttribute(key, String(value)));

	return svg;
}
