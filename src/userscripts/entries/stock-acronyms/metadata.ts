import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Stock Acronyms",
	description: "Display acronyms beside stock names.",
	version: "1.0.0",
	matches: ["https://*.torn.com/page.php?sid=stocks*"],
	runAt: "document-end",
	connect: ["api.torn.com"],
};

export default metadata;
