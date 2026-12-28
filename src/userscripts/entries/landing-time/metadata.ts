import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Landing Time",
	description: "Display at what local time your plane will be landing.",
	version: "1.1.2",
	matches: ["https://*.torn.com/page.php?sid=travel*"],
	runAt: "document-end",
};

export default metadata;
