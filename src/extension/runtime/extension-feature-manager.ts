import { checkDevice, elementBuilder } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireCondition, requireDOMContentLoaded, requireDOMInteractive, requireElement } from "@common/utilities/dom/requires.ts";
import { EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";
import { PHBoldCheck, PHBoldCopy, PHBoldSpinnerGap, PHQuestion, PHXCircle } from "@common/utilities/icons/phosphor-icons.ts";
import { logger as _logger } from "@common/utilities/logging/logger.ts";
import { getErrorEventContext } from "@common/utilities/logging/remote-logging-context.ts";
import {
	companydata,
	factiondata,
	filters,
	loadDatabase,
	localdata,
	npcs,
	settings,
	storageListeners,
	userdata,
	version,
} from "@common/utilities/storage/database.ts";
import { CustomTornToolsError } from "@common/utilities/torntools-errors.ts";
import { arraysEquals, noop, objectsEquals, toClipboard } from "@common/utilities/utilities.ts";
import { SOURCE_SERVICE } from "@extension/services/proxy-services.ts";
import "./extension-feature-manager.css";
import type { FeatureManager } from "@features/feature-manager.ts";
import { ExecutionTiming } from "@features/feature.ts";
import type { Feature } from "@features/feature.ts";

const logger = _logger.withSection("FeatureManager");

type FeatureSingleFn = (() => void) | (() => Promise<void>) | null;

type FeatureFn = FeatureSingleFn;

type FeatureStatus = "disabled" | "failed" | "loaded" | "registered" | "information";

interface ResultOptions {
	message?: string;
}

export class ExtensionFeatureManager implements FeatureManager {
	private readonly containerID: string;
	private container: null | HTMLElement;
	private features: Feature[];
	private initialized: string[];
	private popupLoaded: boolean;
	private readonly resultQueue: [Feature, FeatureStatus, ResultOptions][];
	private errorCount: number;
	private earlyErrors: any[];
	private loadedFeatures: string[];

	constructor() {
		this.containerID = "tt-page-status";
		this.container = null;
		this.features = [];
		this.initialized = [];

		this.popupLoaded = false;
		this.resultQueue = [];
		this.errorCount = 0;
		this.earlyErrors = [];
		this.loadedFeatures = [];

		window.addEventListener("error", (e) => {
			if (shouldIgnoreError(e.message, e.filename)) return;

			if (e.error) {
				if (shouldIgnoreError(e.message, e.error.filename)) return;

				this.logError("Uncaught window error: ", e.error, getErrorEventContext(e));
			} else {
				this.logError("Uncaught window error: ", e, getErrorEventContext(e));
			}
		});
		window.addEventListener("unhandledrejection", (e) => {
			if (shouldIgnoreError(e.reason?.message ?? "", e.reason?.fileName)) return;

			if (e.reason instanceof CustomTornToolsError) {
				e.preventDefault();
				e.stopPropagation();
				e.stopImmediatePropagation();
			}
			this.logError("Uncaught promise rejection:", e.reason);
		});

		logger.force
			.withoutPrefix()
			.info(
				"%cTorn%cTools %cis running.",
				"font-size: 30px; font-weight: 600; color: green;",
				"font-size: 30px; font-weight: 600; color: #000;",
				"font-size: 30px;",
			);
	}

	logError(info: string | string[], error: any, remoteContext?: unknown) {
		if (error?.message === "Extension context invalidated.") return;
		if (error?.message === "Maximum cycles reached." && !settings.developer) {
			logger.to("remote").error(info, error);
			return;
		}

		this.errorCount = this.errorCount + 1;
		if (this.errorCount === 1) {
			// Show error messages with the first error.
			requireCondition(() => {
				if (this.container !== null) return this.container;
				else return null;
			})
				.then((container) => requireElement(".error-messages", { parent: container }))
				.then((messages) => messages.classList.add("show"));
		}

		const message = this.generateErrorMessage(info, error);

		Promise.resolve(remoteContext)
			.then((context) => logger.withRemoteContext(context).error(...message))
			.catch(noop);

		if (!this.container) {
			this.earlyErrors.push(error);
		} else if (this.errorCount <= 25) {
			this.container.dataset.errorCount = this.errorCount.toString();
			this.addErrorToPopup(error).catch((err) => logger.error(err));
		} else {
			this.container.dataset.errorCount = "25+";
		}
	}

	private generateErrorMessage(info: string | string[], error: any): unknown[] {
		const infoMessages: unknown[] = Array.isArray(info) ? [...info] : [info];

		if (error instanceof ErrorEvent) {
			infoMessages.push(`${error.message} @ ${error.filename}:${error.lineno}`);
		} else if (error) {
			infoMessages.push(error);
		}

		return infoMessages;
	}

	private async addErrorToPopup(error: any) {
		if (!this.container) return;

		this.container.dataset.errorCount = this.errorCount.toString();

		let errorElement: HTMLElement;
		if (error != null && typeof error === "object") {
			if (error instanceof Error) {
				errorElement = elementBuilder({
					type: "div",
					class: "error",
					children: [
						elementBuilder({ type: "div", class: "name", text: `${error.name}: ${error.message}` }),
						elementBuilder({ type: "pre", class: "stack", text: await SOURCE_SERVICE.mappedStack(error.stack) }),
					],
				});
			} else if (error instanceof ErrorEvent) {
				const location = await SOURCE_SERVICE.fromSource(error.lineno, error.colno);
				const formattedLocation = location ? `${location.file}:${location.line}` : `${error.filename}:${error.lineno}`;

				errorElement = elementBuilder({
					type: "div",
					class: "error",
					children: [
						elementBuilder({ type: "div", class: "name", text: error.message }),
						elementBuilder({ type: "pre", class: "stack", text: formattedLocation }),
					],
				});
			} else {
				errorElement = elementBuilder({
					type: "pre",
					class: "error",
					children: [elementBuilder({ type: "div", class: "name", text: `Unknown error message: ${String(error)}` })],
				});
			}
		} else {
			errorElement = elementBuilder({
				type: "pre",
				class: "error",
				children: [
					elementBuilder({
						type: "div",
						class: "name",
						text: `Unknown error message: ${error}`,
					}),
				],
			});
		}
		findElement(".error-messages", this.container).appendChild(errorElement);
	}

	private clearEarlyErrors() {
		this.earlyErrors.forEach((error) => this.addErrorToPopup(error));
		this.earlyErrors = [];
	}

	registerFeature(feature: Feature) {
		this.fullyRegisterFeature(feature).catch((error) => {
			this.logError(`Failed to register "${feature.name}".`, error);
			this.showResult(feature, "failed");
		});
	}

	private async fullyRegisterFeature(feature: Feature) {
		const oldFeature = this.findFeature(feature.name);
		if (oldFeature) throw "Feature already registered.";

		if (feature.executionTiming === ExecutionTiming.DOM_INTERACTIVE) {
			await requireDOMInteractive();
		} else if (feature.executionTiming === ExecutionTiming.CONTENT_LOADED) {
			await requireDOMContentLoaded();
		}

		if (!(await feature.precondition())) {
			return;
		}

		logger.debug("Registered new feature.", feature);
		this.features.push(feature);
		this.showResult(feature, "registered", { message: "Loaded. Starting feature." });

		this.startFeature(feature).catch((error) => this.logError(`Failed to start "${feature.name}".`, error));
		this.startLoadListeners(feature);
	}

	findFeature(name: string): Feature | null {
		return this.features.find((feature) => feature.name === name) ?? null;
	}

	private async startFeature(feature: Feature) {
		await Promise.all([loadDatabase(), feature.requiresScreenInformation() ? checkDevice() : Promise.resolve()]);
		try {
			if (feature.isEnabled()) {
				logger.debug("Starting feature.", feature);

				const requirements = await feature.requirements();
				if (typeof requirements === "string") {
					this.showResult(feature, "information", { message: requirements });
					return;
				}

				if (!this.initialized.includes(feature.name)) {
					await this.executeFunction(feature.initialise);
					this.initialized.push(feature.name);
				}
				await this.executeFunction(feature.execute);

				this.loadedFeatures.push(feature.name);
				this.showResult(feature, "loaded");

				if (feature.shouldTriggerEvents()) {
					triggerCustomListener(EVENT_CHANNELS.FEATURE_ENABLED, { name: feature.name });
				}
			} else {
				this.showResult(feature, "disabled");
			}
		} catch (error) {
			this.showResult(feature, "failed");
			this.logError(`Failed to start "${feature.name}".`, error);
		}
	}

	private async reloadFeature(feature: Feature) {
		if (!feature.isEnabled()) return;

		try {
			logger.debug("Reload feature.", feature);

			await this.executeFunction(feature.reload);

			if (feature.shouldTriggerEvents()) {
				triggerCustomListener(EVENT_CHANNELS.FEATURE_RELOADED, { name: feature.name });
			}
		} catch (error) {
			this.showResult(feature, "failed");
			this.logError(`Failed to reload "${feature.name}".`, error);
		}
	}

	startLoadListeners(feature: Feature) {
		const keys = feature.storageKeys();
		if (keys.length === 0) return;

		const storageKeys = keys.reduce<{ [key: string]: string[][] }>((previousValue, currentValue) => {
			const path = currentValue.split(".");
			const area = path[0];
			if (!previousValue[area]) previousValue[area] = [];
			previousValue[area].push(path.slice(1));
			return previousValue;
		}, {});

		for (const [key, getter] of [
			["settings", () => settings],
			["userdata", () => userdata],
			["version", () => version],
			["factiondata", () => factiondata],
			["companydata", () => companydata],
			["localdata", () => localdata],
			["npcs", () => npcs],
			["filters", () => filters],
		] as const) {
			if (!(key in storageKeys)) continue;

			storageListeners[key].push((oldSettings: any) => {
				if (
					!storageKeys[key].some((path) => {
						const newValue = rec(getter(), path);
						const oldValue = rec(oldSettings, path);

						if (Array.isArray(newValue) && Array.isArray(oldValue)) return !arraysEquals(newValue, oldValue);
						else if (newValue instanceof Object && oldValue instanceof Object) return !objectsEquals(newValue, oldValue);

						return newValue !== oldValue;
					})
				)
					return;

				const outcome = this.loadedFeatures.includes(feature.name) ? this.reloadFeature(feature) : this.startFeature(feature);

				outcome.catch((error) => this.logError(`Failed to start or reload "${feature.name}" during an update.`, error));
			});
		}

		function rec(parent: { [key: string]: any }, path: string[]) {
			if (!parent) return undefined;
			if (path.length > 1) return rec(parent[path[0]], path.slice(1));

			return parent[path[0]];
		}
	}

	async executeFunction(func: FeatureFn) {
		if (!func) return Promise.resolve();

		return func();
	}

	showResult(feature: Feature, status: FeatureStatus, options: ResultOptions = {}) {
		if (!this.popupLoaded) {
			this.resultQueue.push([feature, status, options]);
			return;
		}

		void (async () => {
			const container = this.container;
			if (!container) return;

			let row = findElement(`[data-feature-name="${feature.name}"]`, container, true);
			if (row) {
				row.dataset.status = status;

				const statusIcon = findElement("svg", row);
				const newIcon = getIconElement(status);
				statusIcon.replaceWith(newIcon);

				if (options.message) row.setAttribute("title", options.message);
				else row.removeAttribute("title");
			} else {
				row = elementBuilder({
					type: "div",
					class: "tt-feature",
					dataset: { featureName: feature.name, status: status },
					children: [getIconElement(status), elementBuilder({ type: "span", text: feature.name })],
				});

				let scopeEl = findElement(`[data-scope*="${feature.scope}"]`, container, true);
				if (!scopeEl) {
					scopeEl = elementBuilder({
						type: "div",
						dataset: { scope: feature.scope },
						children: [elementBuilder({ type: "div", text: `— ${feature.scope} —` })],
					});
					findElement(".tt-features-list", container).appendChild(scopeEl);
				}
				scopeEl.appendChild(row);
			}
			this.hideEmptyScopes();
		})().catch((error) => {
			this.logError(`Couldn't log result for ${feature.name}: ${JSON.stringify(options)}`, error);
		});

		function getIconElement(status: FeatureStatus) {
			switch (status) {
				case "disabled":
				case "failed":
					return PHXCircle();
				case "loaded":
					return PHBoldCheck();
				case "registered":
					return PHBoldSpinnerGap();
				default:
					return PHQuestion();
			}
		}
	}

	display() {
		if (!this.container) return;

		this.container.className = [
			settings.featureDisplay ? "" : "tt-hidden",
			settings.featureDisplayOnlyFailed ? "only-fails" : "",
			settings.featureDisplayHideDisabled ? "hide-disabled" : "",
			settings.featureDisplayHideEmpty ? "hide-empty" : "",
		]
			.filter((c) => !!c)
			.join(" ");
		this.hideEmptyScopes();
		this.clearEarlyErrors();
	}

	async createPopup() {
		await loadDatabase();

		const popup = elementBuilder({
			type: "div",
			id: this.containerID,
			attributes: {
				tabindex: "0", // To make :focus-within working on div elements
			},
			dataset: {
				errorCount: "0",
			},
			children: [
				elementBuilder({
					type: "div",
					children: [
						elementBuilder({
							type: "button",
							style: { backgroundImage: `url(${browser.runtime.getURL("/images/icon_128.png")})` },
							events: {
								click: (e) => {
									const target = e.target as Element;
									const title = target.matches(`#${this.containerID}`) ? target : target.closest(`#${this.containerID}`)!;

									findElement("button", title).style.backgroundImage = title.classList.toggle("open")
										? `url(${browser.runtime.getURL("/images/svg-icons/cross.svg")})`
										: `url(${browser.runtime.getURL("/images/icon_128.png")})`;
								},
							},
						}),
					],
				}),
				elementBuilder({
					type: "div",
					class: "tt-features-list",
					children: [
						elementBuilder({
							type: "div",
							class: "error-messages",
							children: [
								elementBuilder({
									type: "div",
									class: "heading",
									text: "Errors",
									attributes: { title: "Click to copy all errors" },
									children: [PHBoldCopy()],
									events: {
										click: () => {
											toClipboard(`TornTools ${findElement("#tt-page-status .error-messages").innerText}`);
										},
									},
								}),
							],
						}),
					],
				}),
			],
		});

		if (!document.body) return;

		try {
			document.body.appendChild(popup);
		} catch {
			return;
		}

		this.container = popup;
		this.popupLoaded = true;

		this.display();

		for (const item of this.resultQueue) {
			const [feature, status, options] = item;
			this.showResult(feature, status, options);
		}
	}

	hideEmptyScopes() {
		if (!settings.featureDisplay) return;

		findAllElements(".tt-features-list > div[data-scope]", this.container!).forEach((scopeDiv) => {
			let hideScope = false;
			if (settings.featureDisplayOnlyFailed && findAllElements(":scope > .tt-feature[data-status*='failed']", scopeDiv).length === 0) hideScope = true;
			if (settings.featureDisplayHideDisabled && findAllElements(":scope > .tt-feature:not([data-status*='disabled'])", scopeDiv).length === 0)
				hideScope = true;
			scopeDiv.classList[hideScope ? "add" : "remove"]("no-content");
		});
		if (!findElement(".tt-features-list > div[data-scope]:not(.no-content)", this.container!, true)) this.container!.classList.add("no-content");
		else this.container!.classList.remove("no-content");
	}

	isEnabled(featureConstructor: new () => Feature): boolean {
		const feature = this.features.find((f) => f instanceof featureConstructor);
		if (!feature) return false;

		return feature.isEnabled();
	}
}

const IGNORED_FILES = new Set<string>(["injectedScript", "torn.com/js/", "torn.com/builds/"]);

function shouldIgnoreError(message: string, fileName: string | undefined) {
	if (
		message === "ResizeObserver loop completed with undelivered notifications." &&
		(fileName === "" || // Firefox has no filename for some reason.
			fileName?.includes("torn.com/"))
	) {
		return true;
	}

	return fileName && IGNORED_FILES.values().some((file) => fileName.includes(file));
}
