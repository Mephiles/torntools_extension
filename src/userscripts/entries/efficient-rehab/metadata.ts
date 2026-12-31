import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Efficient Rehab",
	description: "Select how many rehabs are efficient at your current level.",
	version: "1.1.9",
	matches: ["https://*.torn.com/index.php?page=rehab*"],
	runAt: "document-end",
	connect: ["api.torn.com"],
};

export default metadata;
