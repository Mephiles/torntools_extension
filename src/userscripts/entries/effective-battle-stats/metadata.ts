import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Effective Battle Stats",
	description: "Display your effective battle stats in the homepage.",
	version: "1.1.4",
	matches: ["https://*.torn.com/index.php*"],
	runAt: "document-end",
};

export default metadata;
