import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Trade Values",
	description: "Display the value of items on your trades.",
	version: "1.1.4",
	matches: ["https://*.torn.com/trade.php*"],
	runAt: "document-end",
	connect: ["torntools.tornplayground.eu"],
};

export default metadata;
