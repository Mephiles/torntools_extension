import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Grey Completed Courses",
	description: "Grey out education categories you have already completed.",
	version: "1.0.1",
	matches: ["https://*.torn.com/page.php?sid=education*"],
	runAt: "document-end",
};

export default metadata;
