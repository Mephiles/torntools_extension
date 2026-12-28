import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Cooldown End Times",
	description: "Show the end time of cooldowns in tooltips.",
	version: "1.0.1",
	matches: ["https://*.torn.com/*"],
	runAt: "document-end",
};

export default metadata;
