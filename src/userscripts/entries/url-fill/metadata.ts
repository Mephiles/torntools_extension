import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "URL Fill",
	description: "Prefill forms from URL parameters on profiles and properties.",
	version: "1.0.0",
	matches: ["https://*.torn.com/*"],
	runAt: "document-end",
};

export default metadata;
