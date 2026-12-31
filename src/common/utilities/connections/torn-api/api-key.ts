import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { OFFLOAD_SERVICE, ttStorage } from "@common/utilities/context.ts";
import type { KeyInfoResponse, UserBasicResponse } from "tornapi-typescript";

export async function checkAPIPermission(key: string) {
	try {
		const {
			info: {
				access: { type, faction, company },
				user: { id },
			},
		} = await fetchData<KeyInfoResponse>("tornv2", { section: "key", selections: ["info"], key, silent: true });

		if (type === "Limited Access" || type === "Full Access") {
			return { access: true, faction, company, id };
		} else {
			return { access: false };
		}
	} catch (error) {
		throw (error as { error: unknown }).error;
	}
}

export async function changeAPIKey(key: string): Promise<void> {
	try {
		const data = await fetchData<UserBasicResponse>("tornv2", { section: "user", selections: ["basic"], key, silent: true });
		await ttStorage.change({ api: { torn: { key, owner: data.profile.id } } });

		await OFFLOAD_SERVICE.initialize();
	} catch (error) {
		throw (error as { error: unknown }).error;
	}
}
