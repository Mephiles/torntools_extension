import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Hospital Filter",
	description: "Filter the list currently in the hospital.",
	version: "1.2.4",
	matches: ["https://*.torn.com/hospitalview.php*"],
	runAt: "document-end",
};

export default metadata;
