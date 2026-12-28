import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Only New Feed",
	description: "Only show unread items in your forum feeds.",
	version: "1.1.3",
	matches: ["https://*.torn.com/forums.php*"],
	runAt: "document-end",
};

export default metadata;
