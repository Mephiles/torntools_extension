import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata";

const metadata: UserscriptMetadata = {
	name: "Hide Card Skimming Sell Button",
	description: "Hide the Sell button on Card Skimming to avoid accidentally selling recovered card details.",
	version: "1.0.0",
	matches: ["https://*.torn.com/page.php?sid=crimes*"],
	runAt: "document-end",
};

export default metadata;
