import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata.ts";

const metadata: UserscriptMetadata = {
	name: "Specialist Gyms",
	description: "Calculate your stat ratio for activating your specialist gyms.",
	version: "1.3.8",
	matches: ["https://*.torn.com/gym.php*"],
	runAt: "document-start",
	connect: ["api.torn.com"],
};

export default metadata;
