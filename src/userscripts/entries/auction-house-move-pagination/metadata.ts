import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Auction House Move Pagination",
	description: "Move pagination to the top of the list.",
	version: "1.0.0",
	matches: ["https://*.torn.com/amarket.php*"],
	runAt: "document-end",
};

export default metadata;
