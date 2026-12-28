import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "City Items",
	description: "List all available items in your city and allow you to collect them with a single click.",
	version: "1.1.6",
	matches: ["https://*.torn.com/city.php*"],
	runAt: "document-start",
	connect: ["torntools.tornplayground.eu"],
};

export default metadata;
