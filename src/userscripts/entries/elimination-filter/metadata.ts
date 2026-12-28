import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Elimination Filter",
	description: "Filter the elimination rosters.",
	version: "1.1.6",
	matches: ["https://*.torn.com/page.php?sid=elimination*"],
	runAt: "document-end",
};

export default metadata;
