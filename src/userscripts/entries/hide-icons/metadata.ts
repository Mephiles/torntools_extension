import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Hide Icons",
	description: "Hide selected icons in Torn's sidebar.",
	version: "1.0.2",
	matches: ["https://*.torn.com/*"],
	runAt: "document-end",
};

export default metadata;
