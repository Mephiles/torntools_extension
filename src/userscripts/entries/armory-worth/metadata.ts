import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Armory Worth",
	description: "Show total worth of faction armory.",
	version: "1.0.0",
	matches: ["https://*.torn.com/factions.php*"],
	runAt: "document-end",
	connect: ["api.torn.com", "torntools.tornplayground.eu"],
};

export default metadata;
