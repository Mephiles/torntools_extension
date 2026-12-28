import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Chat Font Size",
	description: "Change the font size used in chat.",
	version: "1.0.0",
	matches: ["https://*.torn.com/*"],
	runAt: "document-start",
};

export default metadata;
