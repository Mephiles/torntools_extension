import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Chat Highlight",
	description: "Highlight chat messages containing specific words or sent by specific senders.",
	version: "1.0.0",
	matches: ["https://*.torn.com/*"],
	runAt: "document-end",
};

export default metadata;
