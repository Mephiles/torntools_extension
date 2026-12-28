import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Hide Travel Inventory",
	description: "Show button to hide the travel inventory.",
	version: "1.0.0",
	matches: ["https://*.torn.com/page.php?sid=travel*"],
	runAt: "document-end",
};

export default metadata;
