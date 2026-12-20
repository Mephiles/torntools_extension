import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata";

const metadata: UserscriptMetadata = {
	name: "Gym Titles",
	description: "Show gym details for locked gyms.",
	version: "1.0.0",
	matches: ["https://*.torn.com/gym.php*"],
	runAt: "document-end",
};

export default metadata;
