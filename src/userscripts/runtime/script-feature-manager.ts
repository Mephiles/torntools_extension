import { handleDeviceSizeClasses } from "@common/pages/global-page.ts";
import { RUNTIME_INFORMATION } from "@common/utilities/context.ts";
import { EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import type { FeatureManager } from "@features/feature-manager.ts";
import type { Feature } from "@features/feature.ts";

declare global {
	interface Window {
		ttScriptState?: ScriptState;
	}
}

interface ScriptState {
	enabled: Record<string, boolean>;
}

export class ScriptFeatureManager implements FeatureManager {
	constructor() {
		this.getScriptState();
	}

	createPopup() {}

	logError(info: string | string[], error: any): void {
		logger.error(info, error);
	}

	isEnabled(featureConstructor: new () => Feature): boolean {
		return this.getScriptState().enabled[new featureConstructor().name];
	}

	registerFeature(feature: Feature): void {
		if (feature.requiresScreenInformation()) {
			handleDeviceSizeClasses();
		}

		feature.initialise();
		feature.execute();

		this.getScriptState().enabled[feature.name] = true;
		if (feature.shouldTriggerEvents()) {
			triggerCustomListener(EVENT_CHANNELS.FEATURE_ENABLED, { name: feature.name });
		}
	}

	private getScriptState() {
		const win = RUNTIME_INFORMATION.getWindow();
		if (!win.ttScriptState) {
			const newState: ScriptState = { enabled: {} };
			win.ttScriptState = newState;
			return newState;
		}

		return win.ttScriptState;
	}
}
