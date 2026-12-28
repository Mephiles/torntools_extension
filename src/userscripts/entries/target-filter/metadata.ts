import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Target Filter",
	description: "Filter the target list.",
	version: "1.1.4",
	matches: ["https://*.torn.com/page.php?sid=list&type=targets*"],
	runAt: "document-end",
};

export default metadata;
