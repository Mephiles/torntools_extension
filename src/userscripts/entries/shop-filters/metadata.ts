import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Shop Filters",
	description: "Show filters in the various city item shops.",
	version: "1.1.2",
	matches: ["https://*.torn.com/bigalgunshop.php*", "https://*.torn.com/shops.php*"],
	runAt: "document-end",
	connect: ["torntools.tornplayground.eu"],
};

export default metadata;
