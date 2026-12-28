import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "No Confirm: Stock Benefits",
	description: "Collect stock dividends without opening the dividend panel.",
	version: "1.0.0",
	matches: ["https://*.torn.com/page.php?sid=stocks*"],
	runAt: "document-end",
};

export default metadata;
