<script lang="ts">
	import type { DatabaseKey } from "@common/utilities/storage/database";
	import { TORNTOOLS_STORAGE_RECOVERY_DOC } from "@common/utilities/torn";
	import { Button } from "@svelte/components/ui/button";
	import * as Dialog from "@svelte/components/ui/dialog";
	import { Spinner } from "@svelte/components/ui/spinner";
	import { onMount } from "svelte";
	import { toast } from "svelte-sonner";
	import { checkStorage, discardStorageKey, getStorageLabel, reportStorageRecoveryFailure, resetStorage } from "./storage-recovery";
	import type { StorageRecoveryState } from "./storage-recovery";

	type PendingAction = { kind: "discard"; key: DatabaseKey } | { kind: "reset" };

	let recovery = $state<StorageRecoveryState | null>(null);
	let isBusy = $state(false);
	let dialogOpen = $state(false);
	let pendingAction = $state<PendingAction | null>(null);

	const dialogTitle = $derived(pendingAction?.kind === "reset" ? "Reset everything" : pendingAction ? `Discard ${getStorageLabel(pendingAction.key)}` : "");

	onMount(refresh);

	async function refresh() {
		try {
			const result = await checkStorage();
			recovery = result;

			if (result.repaired.length) {
				toast.warning(`Discarded data that couldn't be read: ${result.repaired.map(({ key }) => getStorageLabel(key)).join(", ")}.`);
			}
		} catch (error) {
			reportStorageRecoveryFailure(error);
			recovery = { repaired: [], remaining: [] };
		}
	}

	function ask(action: PendingAction) {
		pendingAction = action;
		dialogOpen = true;
	}

	async function confirm() {
		const action = pendingAction;
		if (!action || isBusy) return;

		isBusy = true;
		try {
			if (action.kind === "reset") await resetStorage();
			else await discardStorageKey(action.key);

			toast.success(action.kind === "reset" ? "Storage reset." : `Discarded ${getStorageLabel(action.key)}.`);
			dialogOpen = false;
			await refresh();
		} catch (error) {
			reportStorageRecoveryFailure(error);
		} finally {
			isBusy = false;
		}
	}
</script>

<div class="border-border mt-2 rounded-lg border p-3 text-sm">
	<h3 class="text-sm font-bold">Storage problems</h3>

	{#if !recovery}
		<p class="text-muted-foreground mt-1 flex items-center gap-2"><Spinner /> Checking what can be read...</p>
	{:else if !recovery.remaining.length}
		<p class="text-muted-foreground mt-1">No unreadable or damaged data was found.</p>
		<Button type="button" variant="outline" size="sm" class="mt-2 cursor-pointer" disabled={isBusy} onclick={refresh}>Check again</Button>
	{:else}
		<p class="text-muted-foreground mt-1">
			These sections couldn't be read. TornTools keeps running on defaults for them, and nothing else is touched until you decide what to do. Discarding a
			section deletes it for good, so a copy of everything still readable is downloaded first.
			<a class="text-primary underline-offset-1 hover:underline" href={TORNTOOLS_STORAGE_RECOVERY_DOC} target="_blank" rel="noreferrer"
				>What does this mean?</a
			>
		</p>

		<ul class="mt-2 space-y-2">
			{#each recovery.remaining as { key, class: problemClass } (key)}
				<li class="border-border flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2">
					<p>
						<strong>{getStorageLabel(key)}</strong>
						<span class="text-muted-foreground">
							- {problemClass === "unreadable" ? "can't be read at all" : "reads as damaged"}
						</span>
					</p>
					<Button
						type="button"
						variant="destructive"
						size="sm"
						class="cursor-pointer"
						disabled={isBusy}
						onclick={() => ask({ kind: "discard", key })}
					>
						Discard
					</Button>
				</li>
			{/each}
		</ul>

		<div class="mt-3 space-y-2">
			<p class="text-muted-foreground">
				Still not working? Resetting clears everything except your API key and keeps the extension usable, but all other data - settings, notes, filters
				and history - is lost.
			</p>
			<Button type="button" variant="destructive" size="sm" class="cursor-pointer" disabled={isBusy} onclick={() => ask({ kind: "reset" })}>
				Reset everything (keeps API key)
			</Button>
		</div>
	{/if}
</div>

<Dialog.Dialog bind:open={dialogOpen}>
	<Dialog.Content class="sm:max-w-md">
		<Dialog.Header>
			<Dialog.Title>{dialogTitle}</Dialog.Title>
			<Dialog.Description>
				{#if pendingAction?.kind === "reset"}
					Everything except your API key is deleted and TornTools starts from scratch. This can't be undone.
				{:else if pendingAction}
					{getStorageLabel(pendingAction.key)} is deleted and reset to its default. This can't be undone.
				{/if}
				A copy of everything that is still readable is downloaded first.
			</Dialog.Description>
		</Dialog.Header>

		<Dialog.Footer>
			<Button size="sm" variant="destructive" disabled={isBusy} onclick={confirm}>Confirm</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Dialog>
