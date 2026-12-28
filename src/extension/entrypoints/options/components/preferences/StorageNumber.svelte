<script lang="ts">
	import { getPreferenceValue, updatePreferenceValue } from "@common/utilities/storage/preference-storage.ts";
	import type { NumberPreferenceStoragePath } from "@common/utilities/storage/preference-storage.ts";
	import * as Field from "@svelte/components/ui/field";
	import type { FieldOrientation } from "@svelte/components/ui/field/helper.ts";
	import { Input } from "@svelte/components/ui/input";
	import { apiStore, settingsStore } from "../../stores/database-store.svelte.ts";

	interface StorageNumberProps {
		path: NumberPreferenceStoragePath;
		label: string;
		description?: string;
		id?: string;
		min?: number;
		max?: number;
		step?: number;
		disabled?: boolean;
		orientation?: FieldOrientation;
		nullable?: boolean;
	}

	let {
		path,
		label,
		description,
		id = path.replaceAll(".", "-"),
		min = undefined,
		max = undefined,
		step = undefined,
		disabled = false,
		orientation = "responsive",
		nullable = false,
	}: StorageNumberProps = $props();

	const storageSource = $derived({ settings: $settingsStore, api: $apiStore });
	const value = $derived(String(getPreferenceValue(storageSource, path) ?? ""));

	function updateValue(input: string) {
		void updatePreferenceValue(path, input.trim() === "" ? (nullable ? null : 0) : Number(input));
	}
</script>

<Field.Field {orientation} class="border-border bg-background/60 rounded-md border p-2">
	<Field.Content class="flex-none">
		<Field.Label for={id}>{label}</Field.Label>
		{#if description}
			<Field.Description class="text-xs">{description}</Field.Description>
		{/if}
	</Field.Content>

	<Input
		{id}
		type="number"
		pattern="\d*"
		inputmode="numeric"
		{min}
		{max}
		{step}
		{disabled}
		{value}
		oninput={(event) => updateValue(event.currentTarget.value)}
		class="with-number-wheel"
	/>
</Field.Field>
