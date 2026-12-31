import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Easter Eggs",
	description: "Highlight easter eggs during the Easter Egg Hunt event and show where they are.",
	version: "1.0.0",
	matches: ["https://*.torn.com/*"],
	runAt: "document-end",
	connect: ["api.torn.com"],
};

export default metadata;
