<script lang="ts">
	import { formatNumber } from "@common/utilities/formatting.ts";
	import { getPreferenceValue, updatePreferenceValue } from "@common/utilities/storage/preference-storage.ts";
	import type { NumberPreferenceStoragePath } from "@common/utilities/storage/preference-storage.ts";
	import * as Field from "@svelte/components/ui/field";
	import type { FieldOrientation } from "@svelte/components/ui/field/helper.ts";
	import { Input } from "@svelte/components/ui/input";
	import { apiStore, settingsStore } from "../../stores/database-store.svelte.ts";

	interface StorageCurrencyProps {
		path: NumberPreferenceStoragePath;
		label: string;
		description?: string;
		id?: string;
		min?: number;
		max?: number;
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
		disabled = false,
		orientation = "responsive",
		nullable = false,
	}: StorageCurrencyProps = $props();

	const AMOUNT_UNITS: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9 };

	const storageSource = $derived({ settings: $settingsStore, api: $apiStore });
	const storedValue = $derived(getPreferenceValue(storageSource, path));

	let userInput = $state<string | null>(null);

	const displayValue = $derived(userInput ?? formatValue(storedValue));
	const invalid = $derived(userInput !== null && userInput.trim() !== "" && parseInput(userInput) === null);

	function updateUserInput(input: string) {
		userInput = input;

		// Typing a unit like 2.2b expands it to the full amount
		if (/[kmb]$/i.test(input.trim())) {
			const amount = parseInput(input);
			if (amount === null) return;

			userInput = formatValue(amount);
			void updatePreferenceValue(path, amount);
		}
	}

	function commit() {
		if (userInput === null) return;

		const input = userInput.trim();
		userInput = null;

		if (input === "") {
			void updatePreferenceValue(path, nullable ? null : 0);
			return;
		}

		const amount = parseInput(input);
		if (amount === null || amount === storedValue) return;

		void updatePreferenceValue(path, amount);
	}

	function formatValue(value: unknown): string {
		if (typeof value !== "number") return "";

		return formatNumber(value, { currency: true });
	}

	function parseInput(input: string): number | null {
		const normalised = input
			.trim()
			.toLowerCase()
			.replaceAll(/[$,_\s]/g, "");

		const match = normalised.match(/^(-?\d+(?:\.\d+)?)([kmb])?$/);
		if (!match) return null;

		const multiplier = match[2] ? AMOUNT_UNITS[match[2]] : 1;
		const value = Math.round(parseFloat(match[1]) * multiplier);

		return clamp(value);
	}

	function clamp(value: number): number {
		if (min !== undefined) value = Math.max(min, value);
		if (max !== undefined) value = Math.min(max, value);
		return value;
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
		type="text"
		autocomplete="off"
		spellcheck={false}
		{disabled}
		value={displayValue}
		aria-invalid={invalid}
		oninput={(event) => updateUserInput(event.currentTarget.value)}
		onblur={commit}
		onkeydown={(event) => {
			if (event.key === "Enter") commit();
		}}
	/>
</Field.Field>
