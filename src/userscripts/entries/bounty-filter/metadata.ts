import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Bounty Filter",
	description: "Filter the bounties list.",
	version: "1.2.3",
	matches: ["https://*.torn.com/bounties.php*"],
	runAt: "document-end",
};

export default metadata;
