import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Abroad People Filter",
	description: "Filter the list of people abroad.",
	version: "1.2.5",
	matches: ["https://*.torn.com/index.php?page=people*"],
	runAt: "document-end",
};

export default metadata;
