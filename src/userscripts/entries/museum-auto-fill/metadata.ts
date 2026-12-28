import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Museum Auto Fill",
	description: "Autofill number of sets in museum.",
	version: "1.0.0",
	matches: ["https://*.torn.com/museum.php*"],
	runAt: "document-end",
};

export default metadata;
