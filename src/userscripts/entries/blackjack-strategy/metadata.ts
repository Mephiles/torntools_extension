import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Blackjack Strategy",
	description: "Display the best strategic option in blackjack.",
	version: "1.1.4",
	matches: ["https://*.torn.com/page.php?sid=blackjack*"],
	runAt: "document-end",
};

export default metadata;
