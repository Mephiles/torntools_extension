import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Medical Life",
	description: "Show life information when consuming medical items.",
	version: "1.0.0",
	matches: ["https://*.torn.com/factions.php*", "https://*.torn.com/item.php*"],
	runAt: "document-end",
	connect: ["api.torn.com"],
};

export default metadata;
