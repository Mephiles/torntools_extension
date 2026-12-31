import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Hide Attack Buttons",
	description: "Hide selected attack buttons on the attack page.",
	version: "1.0.0",
	matches: ["https://*.torn.com/page.php?sid=attack*"],
	runAt: "document-start",
};

export default metadata;
