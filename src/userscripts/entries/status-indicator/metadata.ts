import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Status Indicator",
	description: "Show user's status indicator next to their name.",
	version: "1.0.0",
	matches: ["https://*.torn.com/profiles.php*"],
	runAt: "document-end",
};

export default metadata;
