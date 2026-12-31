import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "War Report Highlight",
	description: "Highlight yourself in war reports.",
	version: "1.0.0",
	matches: [
		"https://*.torn.com/war.php?step=chainreport*",
		"https://*.torn.com/war.php?step=raidreport*",
		"https://*.torn.com/war.php?step=rankreport*",
		"https://*.torn.com/war.php?step=warreport*",
	],
	runAt: "document-end",
	connect: ["api.torn.com"],
};

export default metadata;
