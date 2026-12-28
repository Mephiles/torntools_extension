import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Settings",
	description: "Shared settings for TornTools userscripts.",
	version: "1.2.10",
	matches: ["https://*.torn.com/preferences.php*"],
	runAt: "document-end",
	connect: ["api.torn.com"],
};

export default metadata;
