import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Prevent Join Attacks",
	description: "Warn you before you join an attack.",
	version: "1.1.2",
	matches: ["https://*.torn.com/page.php?sid=attack*"],
	runAt: "document-start",
};

export default metadata;
