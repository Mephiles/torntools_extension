import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Hide Bazaar Banner",
	description: "Hide bazaar banner (except your own).",
	version: "1.0.0",
	matches: ["https://*.torn.com/bazaar.php*"],
	runAt: "document-start",
};

export default metadata;
