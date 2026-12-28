<script lang="ts">
	import { toast } from "svelte-sonner";
	import { downloadExport, importExportData, parseImportText } from "../export-data.ts";
	import type { ExportData } from "../export-data.ts";
	import ExportMethod from "../ExportMethod.svelte";

	let fileInput: HTMLInputElement | null = null;

	async function exportData(includeApi: boolean) {
		await downloadExport(includeApi);
	}

	async function importData() {
		fileInput?.click();
	}

	async function handleFileChange(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		try {
			const text = await file.text();
			const data = parseImportText(text);
			await handleImportData(data);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Import failed.");
		} finally {
			input.value = "";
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

<input bind:this={fileInput} class="hidden" type="file" accept=".json,application/json" onchange={handleFileChange} />

<ExportMethod
	title="File"
	recommended
	description="Download a formatted file or import one from disk."
	allowApi={true}
	onExport={exportData}
	onImport={importData}
/>
