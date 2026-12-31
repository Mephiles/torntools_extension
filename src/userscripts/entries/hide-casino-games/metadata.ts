import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Hide Casino Games",
	description: "Hide selected casino games from the casino page.",
	version: "1.0.0",
	matches: ["https://*.torn.com/casino.php*"],
	runAt: "document-end",
};

export default metadata;
