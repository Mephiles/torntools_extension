<script lang="ts">
	import { formatTime } from "@common/utilities/formatting.ts";
	import type { DatabaseSettings, DatabaseUserdata } from "@common/utilities/storage/database.ts";
	import { settingsStore, userdataStore } from "@extension/entrypoints/popup/stores/database-store.svelte.ts";
	import { cn } from "@svelte/utils.ts";

	interface Cooldown {
		id: string;
		label: string;
		value: string;
		href: string;
		color: string;
	}

	const { now }: { now: number } = $props();

	const cooldowns = $derived(getCooldowns($userdataStore, $settingsStore, now));

	function getCooldowns(userdata: DatabaseUserdata, settings: DatabaseSettings, currentTime: number): Cooldown[] {
		if (!settings?.apiUsage?.user?.cooldowns || !userdata?.cooldowns) return [];

		return [
			getCooldown("drug", "Drugs", userdata.cooldowns.drug, "https://www.torn.com/item.php#drugs-items", "text-green-500", userdata, currentTime),
			getCooldown(
				"booster",
				"Boosters",
				userdata.cooldowns.booster,
				"https://www.torn.com/item.php#boosters-items",
				"text-orange-500",
				userdata,
				currentTime,
			),
			getCooldown(
				"medical",
				"Medical",
				userdata.cooldowns.medical,
				"https://www.torn.com/item.php#medical-items",
				"text-blue-500",
				userdata,
				currentTime,
			),
		];
	}

	function getCooldown(id: string, label: string, cooldown: number, href: string, color: string, userdata: DatabaseUserdata, currentTime: number): Cooldown {
		const completedAt = userdata.timestamp && cooldown ? (userdata.timestamp + cooldown) * 1000 : 0;

		return {
			id,
			label,
			value: formatTime({ milliseconds: completedAt ? Math.max(completedAt - currentTime, 0) : 0 }, { type: "timer", daysToHours: true }),
			href,
			color,
		};
	}
</script>

{#if cooldowns.length}
	<div class="grid grid-cols-3 gap-1">
		{#each cooldowns as cooldown (cooldown.id)}
			<a class="bg-card border-border/70 hover:bg-muted rounded-lg border p-1 text-center text-xs" href={cooldown.href} target="_blank" rel="noreferrer">
				<div class={cn("font-medium", cooldown.color)}>{cooldown.label}</div>
				<div class="text-foreground/80">{cooldown.value}</div>
			</a>
		{/each}
	</div>
{/if}
