<script lang="ts">
	import { ttStorage } from "@common/utilities/context.ts";
	import { Switch } from "@svelte/components/ui/switch";
	import { toast } from "svelte-sonner";
	import { attackHistoryStore } from "../../stores/database-store.svelte.ts";
	import ResetAction from "../ResetAction.svelte";
	import HistoryTable from "./HistoryTable.svelte";

	let showPercentages = $state(false);
	const amountOfRows = $derived(Object.keys($attackHistoryStore?.history ?? {}).length);

	async function resetHistory() {
		await ttStorage.update("attackHistory", (attackHistory) => {
			attackHistory.fetchData = true;
			attackHistory.history = {};
		});

		toast.success("Attack history reset.");
	}
</script>

<div class="space-y-2">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<div>
			<h1 class="text-2xl font-bold">Attack History</h1>
			<p class="text-muted-foreground text-sm">{amountOfRows} stored {amountOfRows === 1 ? "target" : "targets"}</p>
		</div>
		<div class="flex items-center gap-2">
			<label class="flex items-center gap-2 text-sm" for="show-percentages">
				<Switch id="show-percentages" size="sm" bind:checked={showPercentages} />
				<span>Show percentages</span>
			</label>
			<ResetAction title="Reset attack history" description="Are you sure you want to delete the attack history?" onConfirm={resetHistory} />
		</div>
	</div>

	<HistoryTable {showPercentages} />
</div>
