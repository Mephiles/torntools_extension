<script lang="ts">
	import { getPreferenceValue, updatePreferenceValue } from "@common/utilities/storage/preference-storage.ts";
	import type { StringPreferenceStoragePath } from "@common/utilities/storage/preference-storage.ts";
	import * as Field from "@svelte/components/ui/field";
	import { Input } from "@svelte/components/ui/input";
	import { apiStore, settingsStore } from "../../stores/database-store.svelte.ts";

	interface StorageTextProps {
		path: StringPreferenceStoragePath;
		label: string;
		description?: string;
		id?: string;
	}

	let { path, label, description, id = path.replaceAll(".", "-") }: StorageTextProps = $props();

	const storageSource = $derived({ settings: $settingsStore, api: $apiStore });
	const value = $derived(String(getPreferenceValue(storageSource, path) ?? ""));

	function updateValue(input: string) {
		void updatePreferenceValue(path, input);
	}
</script>

<Field.Field orientation="responsive" class="border-border bg-background/60 rounded-md border p-2">
	<Field.Content>
		<Field.Label for={id}>{label}</Field.Label>
		{#if description}
			<Field.Description class="text-xs">{description}</Field.Description>
		{/if}
	</Field.Content>

	<Input {id} type="text" {value} oninput={(event) => updateValue(event.currentTarget.value)} />
</Field.Field>
