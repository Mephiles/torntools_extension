import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Highlight OC",
	description: "Highlight your own organized crime on the faction page.",
	version: "1.0.0",
	matches: ["https://*.torn.com/factions.php*"],
	runAt: "document-end",
	connect: ["api.torn.com"],
};

export default metadata;
