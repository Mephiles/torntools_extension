import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Education Finish Time",
	description: "Show education course finish time.",
	version: "1.0.0",
	matches: ["https://*.torn.com/page.php?sid=education*"],
	runAt: "document-end",
	connect: ["api.torn.com"],
};

export default metadata;
