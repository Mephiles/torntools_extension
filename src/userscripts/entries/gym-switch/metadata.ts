import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Gym Switch",
	description: "Switch to a better gym when training.",
	version: "1.0.9",
	matches: ["https://*.torn.com/gym.php*"],
	runAt: "document-end",
	connect: ["api.torn.com"],
};

export default metadata;
