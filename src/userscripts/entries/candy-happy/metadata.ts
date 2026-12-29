import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Candy Happy",
	description: "Show the amount of happy candy would give.",
	version: "1.1.10",
	matches: ["https://*.torn.com/item.php*"],
	runAt: "document-end",
	connect: ["api.torn.com", "torntools.tornplayground.eu"],
};

export default metadata;
