<script lang="ts">
	import { ttStorage } from "@common/utilities/context.ts";
	import { stakeoutsStore } from "@extension/entrypoints/targets/stores/database-store.svelte.ts";
	import { columns } from "./columns.ts";
	import type { BooleanAlertKey, NumberAlertKey, StakeoutRow } from "./columns.ts";
	import DataTable from "./data-table.svelte";
	import { getStakeoutRows, getStoredStakeouts } from "./helpers.ts";

	const rows = $derived(getStakeoutRows($stakeoutsStore));

	function updateRows(nextRows: StakeoutRow[]) {
		const nextStakeouts = getStoredStakeouts(nextRows);

		ttStorage.update("stakeouts", (stakeouts) => (stakeouts.list = nextStakeouts.list));
	}

	function removeStakeout(id: number) {
		updateRows(rows.filter((row) => row.id !== id));
	}

	function updateLabel(id: number, label: string) {
		updateRows(rows.map((row) => (row.id === id ? { ...row, label } : row)));
	}

	function updateBooleanAlert(id: number, key: BooleanAlertKey, value: boolean) {
		updateRows(rows.map((row) => (row.id === id ? { ...row, alerts: { ...row.alerts, [key]: value } } : row)));
	}

	function updateNumberAlert(id: number, key: NumberAlertKey, value: string) {
		const nextValue = Number.parseInt(value, 10);
		updateRows(rows.map((row) => (row.id === id ? { ...row, alerts: { ...row.alerts, [key]: Number.isNaN(nextValue) ? false : nextValue } } : row)));
	}
</script>

<DataTable
	data={rows}
	{columns}
	onRemove={removeStakeout}
	onLabelChange={updateLabel}
	onBooleanAlertChange={updateBooleanAlert}
	onNumberAlertChange={updateNumberAlert}
/>
