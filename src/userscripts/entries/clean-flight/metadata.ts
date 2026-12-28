import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Clean Flight",
	description: "Hide plane and funfact box while flying.",
	version: "1.0.0",
	matches: ["https://*.torn.com/page.php?sid=travel*"],
	runAt: "document-end",
};

export default metadata;
