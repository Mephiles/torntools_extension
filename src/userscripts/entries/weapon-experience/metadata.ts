import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Weapon Experience",
	description: "Show your weapon experience while attacking.",
	version: "1.1.7",
	matches: ["https://*.torn.com/page.php?sid=attack*"],
	runAt: "document-end",
	connect: ["api.torn.com"],
};

export default metadata;
