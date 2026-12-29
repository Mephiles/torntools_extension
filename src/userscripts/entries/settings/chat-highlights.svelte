<script lang="ts">
	import { HIGHLIGHT_PLACEHOLDERS } from "@common/utilities/torn.ts";
	import type { SavedHighlight } from "@features/chat-highlight/chat-highlight.ts";
	import styles from "./chat-highlights.module.css";

	interface ChatHighlightsProps {
		value: SavedHighlight[];
		onchange: (next: SavedHighlight[]) => void;
	}

	let { value, onchange }: ChatHighlightsProps = $props();

	function addHighlight() {
		onchange([...value, { name: "", color: "#7ca900" }]);
	}

	function updateHighlight(index: number, key: keyof SavedHighlight, field: string) {
		const highlight = value[index];
		if (!highlight) return;

		const next = [...value];
		next[index] = { ...highlight, [key]: field };
		onchange(next);
	}

	function removeHighlight(index: number) {
		onchange(value.filter((_, i) => i !== index));
	}
</script>

<div class={styles.highlights}>
	<div class={styles.toolbar}>
		<span class={styles.hint}>
			Placeholders: {HIGHLIGHT_PLACEHOLDERS.map((placeholder) => `${placeholder.name} (${placeholder.description})`).join(", ")}
		</span>
		<button type="button" class={styles.add} onclick={addHighlight}>Add highlight</button>
	</div>

	{#if value.length}
		<div class={styles.list}>
			{#each value as highlight, index (index)}
				<div class={styles.item}>
					<input
						class={styles.name}
						type="text"
						placeholder="Name"
						aria-label="Highlight name"
						value={highlight.name}
						onchange={(event) => updateHighlight(index, "name", event.currentTarget.value)}
					/>
					<input
						class={styles.color}
						type="color"
						aria-label="Highlight color"
						value={highlight.color}
						onchange={(event) => updateHighlight(index, "color", event.currentTarget.value)}
					/>
					<button
						type="button"
						class={styles.remove}
						aria-label={`Remove ${highlight.name.trim() || "chat highlight"}`}
						onclick={() => removeHighlight(index)}
					>
						Remove
					</button>
				</div>
			{/each}
		</div>
	{:else}
		<p class={styles.empty}>No highlights configured.</p>
	{/if}
</div>
