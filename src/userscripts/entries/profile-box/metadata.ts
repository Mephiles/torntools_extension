import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Profile Box: Stats & Spies",
	description: "Compare personal stats and spy results from the profile you are currently viewing.",
	version: "2.0.1",
	matches: ["https://*.torn.com/profiles.php*"],
	runAt: "document-end",
	connect: ["api.torn.com", "yata.yt", "www.tornstats.com"],
};

export default metadata;
