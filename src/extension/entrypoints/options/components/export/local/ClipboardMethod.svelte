<script lang="ts">
	import { toClipboard } from "@common/utilities/utilities.ts";
	import { Textarea } from "@svelte/components/ui/textarea";
	import { toast } from "svelte-sonner";
	import { getExportData, importExportData, parseImportText } from "../export-data.ts";
	import type { ExportData } from "../export-data.ts";
	import ExportMethod from "../ExportMethod.svelte";

	let importText = $state("");

	async function exportData(includeApi: boolean) {
		const data = JSON.stringify(await getExportData(includeApi));
		const copied = toClipboard(data);
		if (!copied) {
			toast.error("Failed to copy the export to your clipboard.");
			return;
		}

		toast.success("Copied database to your clipboard.");
	}

	async function importData() {
		try {
			const data = parseImportText(importText);
			await handleImportData(data);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Couldn't read the imported data.");
		}
	}

	async function handleImportData(data: ExportData) {
		try {
			await importExportData(data);
			toast.success("Imported data.");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Couldn't save the imported database.");
		}
	}
</script>

<ExportMethod
	title="Clipboard"
	description="Copy a compact version of the database, or paste one back in manually."
	allowApi={true}
	onExport={exportData}
	onImport={importData}
>
	{#snippet extraImportInput()}
		<Textarea bind:value={importText} rows={6} class="field-sizing-fixed text-xs" placeholder="Paste your exported JSON here." />
	{/snippet}
</ExportMethod>
