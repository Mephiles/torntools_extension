<script lang="ts">
	import { CORE_TEAM } from "@common/utilities/team.ts";
	import TeamList from "./TeamList.svelte";

	const activeMembers = CORE_TEAM.filter((member) => !member.inactive);
	const inactiveMembers = CORE_TEAM.filter((member) => member.inactive);
</script>

<section class="border-border bg-card rounded-lg border px-3 py-2">
	<h2 class="text-lg font-bold">Team</h2>
	<p class="text-muted-foreground text-sm">
		TornTools is free to use but if you feel like giving back to the developers then feel free to donate in-game or via one of the donation links.
	</p>

	<div class="my-2">
		<TeamList members={activeMembers} />
	</div>

	{#if inactiveMembers.length}
		<h3 class="font-bold">Inactive</h3>
		<p class="text-muted-foreground text-sm">
			These members where so monumental to the creation to TornTools that even with them inactive they earned a permanent spot on the list. However, do
			not message them with issues and suggestions as they no longer actively work on TornTools.
		</p>

		<div class="my-2">
			<TeamList members={inactiveMembers} />
		</div>
	{/if}

	<p class="text-muted-foreground text-sm">
		and everyone else who contributed to our codebase, helped us beta-test, provided feedback, suggestions and bug reports, or just generally helped out in
		the Discord.
	</p>
</section>
