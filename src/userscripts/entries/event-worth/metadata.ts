import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Event Worth",
	description: "Show the worth of points, bazaar sales and item market sales on event hover.",
	version: "1.0.0",
	matches: ["https://*.torn.com/events.php*"],
	runAt: "document-end",
};

export default metadata;
