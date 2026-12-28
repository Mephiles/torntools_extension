<script lang="ts">
	import { ttStorage } from "@common/utilities/context.ts";
	import { HIGHLIGHT_PLACEHOLDERS } from "@common/utilities/torn.ts";
	import type { SavedHighlight } from "@features/chat-highlight/chat-highlight.ts";
	import { Button } from "@svelte/components/ui/button";
	import { Input } from "@svelte/components/ui/input";
	import PlusIcon from "phosphor-svelte/lib/PlusIcon";
	import TrashIcon from "phosphor-svelte/lib/TrashIcon";
	import { settingsStore } from "../../../stores/database-store.svelte.ts";
	import PreferenceSectionCard from "../PreferenceSectionCard.svelte";

	async function updateHighlights(newHighlights: SavedHighlight[]) {
		await ttStorage.change({ settings: { pages: { chat: { highlights: newHighlights } } } });
	}

	function addHighlight() {
		void updateHighlights([...$settingsStore.pages.chat.highlights, { name: "", color: "#7ca900" } satisfies SavedHighlight]);
	}

	function updateHighlight(index: number, newHighlight: SavedHighlight) {
		const newHighlights = [...$settingsStore.pages.chat.highlights];
		newHighlights[index] = newHighlight;
		void updateHighlights(newHighlights);
	}

	function updateHighlightField<K extends keyof SavedHighlight>(index: number, key: K, value: SavedHighlight[K]) {
		const highlight = $settingsStore.pages.chat.highlights[index];
		if (!highlight) return;

		updateHighlight(index, { ...highlight, [key]: value });
	}

	function removeHighlight(index: number) {
		void updateHighlights($settingsStore.pages.chat.highlights.filter((_, i) => i !== index));
	}
</script>

<PreferenceSectionCard title="Highlights">
	{#snippet action()}
		<Button type="button" size="icon-xs" variant="outline" aria-label="Add chat highlight" onclick={addHighlight}>
			<PlusIcon />
		</Button>
	{/snippet}

	<div class="text-muted-foreground p-2 text-xs">
		Placeholders:

		<ul class="list-disc pl-4">
			{#each HIGHLIGHT_PLACEHOLDERS as placeholder, index (index)}
				<li>{placeholder.name}: {placeholder.description}</li>
			{/each}
		</ul>
	</div>

	{#if $settingsStore.pages.chat.highlights.length}
		<div class="space-y-1">
			{#each $settingsStore.pages.chat.highlights as highlight, index (index)}
				<div class="border-border bg-background/60 rounded-md border p-2">
					<div class="grid gap-2 md:grid-cols-[1fr_40px_28px]">
						<Input
							value={highlight.name}
							class="h-7"
							placeholder="Name"
							oninput={(event) => updateHighlightField(index, "name", event.currentTarget.value)}
						/>

						<Input
							value={highlight.color}
							class="h-7"
							placeholder="Color"
							type="color"
							oninput={(event) => updateHighlightField(index, "color", event.currentTarget.value)}
						/>

						<Button
							type="button"
							size="icon-sm"
							variant="destructive"
							aria-label={`Remove ${highlight.name.trim() || "chat highlight"}`}
							onclick={() => removeHighlight(index)}
						>
							<TrashIcon />
						</Button>
					</div>
				</div>
			{/each}
		</div>
	{:else}
		<p class="border-border text-muted-foreground rounded-md border border-dashed p-2 text-center">No highlights configured.</p>
	{/if}
</PreferenceSectionCard>
