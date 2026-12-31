import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Gym Progress",
	description: "Display estimated gym energy progress.",
	version: "1.0.1",
	matches: ["https://*.torn.com/gym.php*"],
	runAt: "document-end",
	connect: ["api.torn.com"],
};

export default metadata;
