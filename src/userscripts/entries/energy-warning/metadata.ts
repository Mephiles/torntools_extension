import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Energy Warning",
	description: "Warn when using an item would push your energy above 1000.",
	version: "1.0.0",
	matches: ["https://*.torn.com/factions.php*", "https://*.torn.com/item.php*"],
	runAt: "document-end",
	connect: ["torntools.tornplayground.eu"],
};

export default metadata;
