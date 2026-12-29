<script lang="ts">
	import { EVENT_FILTER_CATEGORIES } from "@common/utilities/notification-events.ts";
	import type { BooleanPreferenceStoragePath } from "@common/utilities/storage/preference-storage.ts";
	import PreferenceSettingGroup from "../../PreferenceSettingGroup.svelte";
	import StorageSwitch from "../../StorageSwitch.svelte";

	interface NotificationEventFiltersProps {
		disabled?: boolean;
	}

	let { disabled = false }: NotificationEventFiltersProps = $props();

	const options = EVENT_FILTER_CATEGORIES.map(({ key, label }) => ({
		key,
		label,
		path: `settings.notifications.types.eventsFilter.${key}` as BooleanPreferenceStoragePath,
	}));
</script>

<PreferenceSettingGroup
	title="Filter out events"
	description="Event types that won't send a notification."
	contentClass="grid gap-1 grid-cols-2 md:grid-cols-3"
>
	{#each options as option (option.key)}
		<StorageSwitch path={option.path} label={option.label} compact {disabled} />
	{/each}
</PreferenceSettingGroup>
