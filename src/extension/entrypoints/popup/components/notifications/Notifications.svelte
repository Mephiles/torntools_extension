<script lang="ts">
	import type { TTNotification } from "@common/utilities/storage/default-database.ts";
	import Notification from "@extension/entrypoints/popup/components/notifications/Notification.svelte";
	import { notificationHistoryStore } from "../../stores/database-store.svelte.ts";

	type StoredNotification = Exclude<TTNotification, { combined: true }>;

	const notifications = $derived(($notificationHistoryStore ?? []).filter(isStoredNotification));

	function isStoredNotification(notification: TTNotification): notification is StoredNotification {
		return !("combined" in notification);
	}
</script>

<div class="space-y-2">
	{#each notifications as notification, index (index)}
		<Notification {notification} />
	{:else}
		<div class="text-muted-foreground text-sm">No notification history.</div>
	{/each}
</div>
