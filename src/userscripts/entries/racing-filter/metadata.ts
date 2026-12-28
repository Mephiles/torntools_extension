import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Racing Filter",
	description: "Filter the racing competition list.",
	version: "1.3.6",
	matches: ["https://*.torn.com/page.php?sid=racing*"],
	runAt: "document-end",
};

export default metadata;
