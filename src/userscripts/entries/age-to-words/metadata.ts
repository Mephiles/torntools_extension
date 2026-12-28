import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Age to Words",
	description: "Show age of profile in words.",
	version: "1.0.0",
	matches: ["https://*.torn.com/profiles.php*"],
	runAt: "document-end",
};

export default metadata;
