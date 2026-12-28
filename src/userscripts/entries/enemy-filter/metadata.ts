import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Enemy Filter",
	description: "Filter the enemy list.",
	version: "1.1.4",
	matches: ["https://*.torn.com/page.php?sid=list&type=enemies*"],
	runAt: "document-end",
};

export default metadata;
