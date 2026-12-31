import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Bank Investment Due Time",
	description: "Show when your bank investment will be completed.",
	version: "1.0.0",
	matches: ["https://*.torn.com/bank.php*"],
	runAt: "document-end",
	connect: ["api.torn.com"],
};

export default metadata;
