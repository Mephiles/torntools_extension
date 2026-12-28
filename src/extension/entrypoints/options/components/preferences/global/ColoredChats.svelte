<script lang="ts">
	import { ttStorage } from "@common/utilities/context.ts";
	import { CHAT_TITLE_COLORS } from "@common/utilities/torn.ts";
	import type { ColoredChatOption } from "@features/colored-chat/colored-chat.ts";
	import { Button } from "@svelte/components/ui/button";
	import { Input } from "@svelte/components/ui/input";
	import PlusIcon from "phosphor-svelte/lib/PlusIcon";
	import TrashIcon from "phosphor-svelte/lib/TrashIcon";
	import { settingsStore } from "../../../stores/database-store.svelte.ts";
	import ItemSelect from "../ItemSelect.svelte";
	import PreferenceSectionCard from "../PreferenceSectionCard.svelte";

	const colorOptions = Object.keys(CHAT_TITLE_COLORS).map((value) => ({
		value,
		label: value.replace(/^./, (letter) => letter.toUpperCase()),
	}));

	async function updateColoredChats(nextLinks: ColoredChatOption[]) {
		await ttStorage.change({ settings: { pages: { chat: { titleHighlights: nextLinks } } } });
	}

	function addColoredChat() {
		void updateColoredChats([...$settingsStore.pages.chat.titleHighlights, { title: "", color: "blue" } satisfies ColoredChatOption]);
	}

	function updateColoredChat(index: number, newColoredChat: ColoredChatOption) {
		const newColoredChats = [...$settingsStore.pages.chat.titleHighlights];
		newColoredChats[index] = newColoredChat;
		void updateColoredChats(newColoredChats);
	}

	function updateColoredChatField<K extends keyof ColoredChatOption>(index: number, key: K, value: ColoredChatOption[K]) {
		const highlight = $settingsStore.pages.chat.titleHighlights[index];
		if (!highlight) return;

		updateColoredChat(index, { ...highlight, [key]: value });
	}

	function removeColoredChat(index: number) {
		void updateColoredChats($settingsStore.pages.chat.titleHighlights.filter((_, i) => i !== index));
	}
</script>

<PreferenceSectionCard title="Colored Chats">
	{#snippet action()}
		<Button type="button" size="icon-xs" variant="outline" aria-label="Add colored chat" onclick={addColoredChat}>
			<PlusIcon />
		</Button>
	{/snippet}

	{#if $settingsStore.pages.chat.titleHighlights.length}
		<div class="space-y-1">
			{#each $settingsStore.pages.chat.titleHighlights as highlight, index (index)}
				<div class="border-border bg-background/60 rounded-md border p-2">
					<div class="grid gap-2 md:grid-cols-[repeat(2,1fr)_28px]">
						<Input
							value={highlight.title}
							class="h-7"
							placeholder="Title"
							oninput={(event) => updateColoredChatField(index, "title", event.currentTarget.value)}
						/>

						<ItemSelect
							id={`colored-chat-${index}-color`}
							items={colorOptions}
							placeholder="Color"
							value={highlight.color}
							onValueChange={(nextValue) => void updateColoredChatField(index, "color", nextValue)}
						/>

						<Button
							type="button"
							size="icon-sm"
							variant="destructive"
							aria-label={`Remove ${highlight.title.trim() || "colored chat"}`}
							onclick={() => removeColoredChat(index)}
						>
							<TrashIcon />
						</Button>
					</div>
				</div>
			{/each}
		</div>
	{:else}
		<p class="border-border text-muted-foreground rounded-md border border-dashed p-2 text-center">No colored chats configured.</p>
	{/if}
</PreferenceSectionCard>
