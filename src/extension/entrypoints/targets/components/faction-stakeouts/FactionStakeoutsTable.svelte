<script lang="ts">
	import { ttStorage } from "@common/utilities/context.ts";
	import { factionStakeoutsStore } from "@extension/entrypoints/targets/stores/database-store.svelte.ts";
	import { columns } from "./columns.ts";
	import type { BooleanAlertKey, FactionStakeoutRow, NumberAlertKey } from "./columns.ts";
	import DataTable from "./data-table.svelte";
	import { getFactionStakeoutRows, getStoredFactionStakeouts } from "./helpers.ts";

	const rows = $derived(getFactionStakeoutRows($factionStakeoutsStore));

	function updateRows(nextRows: FactionStakeoutRow[]) {
		const nextStakeouts = getStoredFactionStakeouts(nextRows);

		ttStorage.update("factionStakeouts", (factionStakeouts) => (factionStakeouts.list = nextStakeouts.list));
	}

	function removeFactionStakeout(id: number) {
		updateRows(rows.filter((row) => row.id !== id));
	}

	function updateBooleanAlert(id: number, key: BooleanAlertKey, value: boolean) {
		updateRows(rows.map((row) => (row.id === id ? { ...row, alerts: { ...row.alerts, [key]: value } } : row)));
	}

	function updateNumberAlert(id: number, key: NumberAlertKey, value: string) {
		const nextValue = Number.parseInt(value, 10);
		updateRows(rows.map((row) => (row.id === id ? { ...row, alerts: { ...row.alerts, [key]: Number.isNaN(nextValue) ? false : nextValue } } : row)));
	}
</script>

<DataTable data={rows} {columns} onRemove={removeFactionStakeout} onBooleanAlertChange={updateBooleanAlert} onNumberAlertChange={updateNumberAlert} />
