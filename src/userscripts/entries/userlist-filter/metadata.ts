import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Userlist Filter",
	description: "Filter the (advanced) search userlist.",
	version: "1.2.6",
	matches: ["https://*.torn.com/page.php?sid=UserList*"],
	runAt: "document-end",
};

export default metadata;
