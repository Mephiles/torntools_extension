import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Museum Market Link",
	description: "Show a link to the Item Market when viewing an item's details.",
	version: "1.0.0",
	matches: ["https://*.torn.com/museum.php*"],
	runAt: "document-end",
	connect: ["torntools.tornplayground.eu"],
};

export default metadata;
