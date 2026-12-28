import { beforeEach, describe, expect, it, mock } from "bun:test";

const permissions = {
	contains: mock(async (_permissions: unknown): Promise<boolean> => true),
	getAll: mock(async (): Promise<Record<string, unknown>> => ({ permissions: [], origins: [] })),
	request: mock(async (_permissions: unknown): Promise<boolean> => true),
};

mock.module("wxt/browser", () => ({ browser: { permissions } }));

import { REMOTE_LOGGING_ORIGIN } from "@common/utilities/logging/remote-logging.ts";
import { hasRemoteLoggingPermissions, requestRemoteLoggingPermissions, supportsRemoteLoggingDataCollectionPermissions } from "./remote-logging-state.ts";

beforeEach(() => {
	permissions.contains.mockClear();
	permissions.contains.mockResolvedValue(true);
	permissions.getAll.mockClear();
	permissions.getAll.mockResolvedValue({ permissions: [], origins: [] });
	permissions.request.mockClear();
	permissions.request.mockResolvedValue(true);
});

describe("hasRemoteLoggingPermissions", () => {
	it("is false without the logging origin", async () => {
		permissions.contains.mockResolvedValue(false);

		expect(await hasRemoteLoggingPermissions()).toBe(false);
		expect(permissions.getAll).not.toHaveBeenCalled();
	});

	it("ignores data collection where the browser does not report it", async () => {
		expect(await hasRemoteLoggingPermissions()).toBe(true);
	});

	it("is false while technicalAndInteraction is not granted", async () => {
		permissions.getAll.mockResolvedValue({ permissions: [], origins: [], data_collection: [] });

		expect(await hasRemoteLoggingPermissions()).toBe(false);
	});

	it("is true once technicalAndInteraction is granted", async () => {
		permissions.getAll.mockResolvedValue({ permissions: [], origins: [], data_collection: ["technicalAndInteraction"] });

		expect(await hasRemoteLoggingPermissions()).toBe(true);
	});
});

describe("supportsRemoteLoggingDataCollectionPermissions", () => {
	it("is false where the browser does not report data collection", async () => {
		expect(await supportsRemoteLoggingDataCollectionPermissions()).toBe(false);
	});

	it("is true where the browser reports data collection", async () => {
		permissions.getAll.mockResolvedValue({ permissions: [], origins: [], data_collection: [] });

		expect(await supportsRemoteLoggingDataCollectionPermissions()).toBe(true);
	});
});

describe("requestRemoteLoggingPermissions", () => {
	it("does not ask for data collection where the browser has none", async () => {
		expect(await requestRemoteLoggingPermissions(false)).toBe(true);
		expect(permissions.request).toHaveBeenCalledWith({ origins: [REMOTE_LOGGING_ORIGIN] });
	});

	it("asks for technicalAndInteraction where the browser reports data collection", async () => {
		permissions.getAll.mockResolvedValue({ permissions: [], origins: [], data_collection: ["technicalAndInteraction"] });

		expect(await requestRemoteLoggingPermissions(true)).toBe(true);
		expect(permissions.request).toHaveBeenCalledWith({
			origins: [REMOTE_LOGGING_ORIGIN],
			data_collection: ["technicalAndInteraction"],
		});
	});
});
