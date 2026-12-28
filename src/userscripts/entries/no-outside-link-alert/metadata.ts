import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "No Outside Link Alert",
	description: "Skip Torn's confirmation prompt for links that lead outside Torn.",
	version: "1.0.0",
	matches: ["https://*.torn.com/*"],
	runAt: "document-start",
};

export default metadata;
