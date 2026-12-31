import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Friendly Fire",
	description: "Show a warning on profiles of faction members and allied factions.",
	version: "1.0.0",
	matches: ["https://*.torn.com/profiles.php*"],
	runAt: "document-end",
	connect: ["api.torn.com"],
};

export default metadata;
