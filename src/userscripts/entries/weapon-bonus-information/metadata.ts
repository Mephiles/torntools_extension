import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Weapon Bonus Information",
	description: "Show the weapon bonus behind each line of the attack log.",
	version: "1.0.2",
	matches: ["https://*.torn.com/page.php?sid=attacklog*"],
	runAt: "document-end",
};

export default metadata;
