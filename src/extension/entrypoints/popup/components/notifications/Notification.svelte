<script lang="ts">
	import { formatDate, formatTime } from "@common/utilities/formatting.ts";
	import type { TTFullNotification } from "@common/utilities/storage/default-database.ts";
	import { isToday } from "@common/utilities/utilities.ts";
	import { Card, CardContent } from "@svelte/components/ui/card";

	const { notification }: { notification: TTFullNotification } = $props();

	const displayTitle = $derived(notification.title.replace("TornTools - ", ""));
</script>

<Card size="sm" class="py-2!">
	<CardContent class="px-2! text-xs">
		<a href={notification.url} target="_blank" rel="noreferrer">
			<div class="flex justify-between">
				<span class="text-foreground font-bold">{displayTitle}</span>
				<span class="text-muted-foreground">
					{#if isToday(notification.date)}
						{formatTime(notification.date)}
					{:else}
						{formatDate(notification.date)} {formatTime(notification.date)}
					{/if}
				</span>
			</div>
			<div class="text-muted-foreground">{notification.message}</div>
		</a>
	</CardContent>
</Card>
