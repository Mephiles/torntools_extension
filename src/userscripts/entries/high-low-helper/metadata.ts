import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "High Low Helper",
	description: "Display the best strategic option in high-low.",
	version: "1.1.3",
	matches: ["https://*.torn.com/page.php?sid=highlow*"],
	runAt: "document-end",
};

export default metadata;
