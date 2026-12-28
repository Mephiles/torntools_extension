import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Stocks Money Input",
	description: "Easier money parking in stocks.",
	version: "1.2.2",
	matches: ["https://*.torn.com/page.php?sid=stocks*"],
	runAt: "document-end",
};

export default metadata;
