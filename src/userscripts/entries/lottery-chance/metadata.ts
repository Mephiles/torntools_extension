import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Lottery Chance",
	description: "Show current lottery chances.",
	version: "1.0.0",
	matches: ["https://*.torn.com/page.php?sid=lottery*"],
	runAt: "document-end",
};

export default metadata;
