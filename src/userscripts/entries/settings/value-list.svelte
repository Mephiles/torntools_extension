<script lang="ts">
	import styles from "./value-list.module.css";

	interface ValueListProps {
		value: (string | number)[];
		onchange: (next: (string | number)[]) => void;
	}

	let { value, onchange }: ValueListProps = $props();

	let pending = $state<{ rowId: number; value: string }[]>([]);
	let nextRowId = 0;

	function parseValue(raw: string) {
		const trimmed = raw.trim();
		if (!trimmed) return null;

		const numeric = Number(trimmed);
		return Number.isNaN(numeric) ? trimmed : numeric;
	}

	function addRow() {
		pending = [...pending, { rowId: nextRowId++, value: "" }];
	}

	function updateRow(rowId: number, value: string) {
		pending = pending.map((row) => (row.rowId === rowId ? { ...row, value } : row));
	}

	function saveRow(row: { rowId: number; value: string }) {
		const parsed = parseValue(row.value);
		if (parsed === null) return;

		onchange([...value, parsed]);
		pending = pending.filter((pendingRow) => pendingRow.rowId !== row.rowId);
	}

	function saveRowOnFocusOut(event: FocusEvent, row: { rowId: number; value: string }) {
		if (event.currentTarget instanceof HTMLElement && event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) {
			return;
		}

		saveRow(row);
	}

	function removeRow(rowId: number) {
		pending = pending.filter((row) => row.rowId !== rowId);
	}

	function updateValue(index: number, raw: string) {
		const parsed = parseValue(raw);
		if (parsed === null) return;

		const next = [...value];
		next[index] = parsed;
		onchange(next);
	}

	function removeValue(index: number) {
		onchange(value.filter((_, itemIndex) => itemIndex !== index));
	}
</script>

<div class={styles.list}>
	<div class={styles.toolbar}>
		<button type="button" class={styles.add} onclick={addRow}>Add</button>
	</div>

	{#if value.length || pending.length}
		<div class={styles.rows}>
			{#each value as item, index (index)}
				<div class={styles.item}>
					<input
						class={styles.input}
						type="text"
						aria-label={`Value ${index + 1}`}
						placeholder="Value"
						value={String(item)}
						onchange={(event) => updateValue(index, event.currentTarget.value)}
					/>
					<button type="button" class={styles.remove} aria-label={`Remove ${String(item) || "value"}`} onclick={() => removeValue(index)}>
						Remove
					</button>
				</div>
			{/each}
			{#each pending as row (row.rowId)}
				<div class={styles.item} onfocusout={(event) => saveRowOnFocusOut(event, row)}>
					<input
						class={styles.input}
						type="text"
						aria-label="New value"
						placeholder="Value"
						value={row.value}
						oninput={(event) => updateRow(row.rowId, event.currentTarget.value)}
						onkeydown={(event) => {
							if (event.key === "Enter") saveRow(row);
						}}
					/>
					<button type="button" class={styles.remove} aria-label="Remove new value" onclick={() => removeRow(row.rowId)}>Remove</button>
				</div>
			{/each}
		</div>
	{:else}
		<p class={styles.empty}>No values configured.</p>
	{/if}
</div>
