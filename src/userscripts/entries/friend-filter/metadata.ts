import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Friend Filter",
	description: "Filter the friend list.",
	version: "1.1.4",
	matches: ["https://*.torn.com/page.php?sid=list&type=friends*"],
	runAt: "document-end",
};

export default metadata;
