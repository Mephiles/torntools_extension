import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Bar Links",
	description: "Make the bars clickable.",
	version: "1.1.2",
	matches: ["https://*.torn.com/*"],
	runAt: "document-end",
};

export default metadata;
