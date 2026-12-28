<script lang="ts">
	import { changeAPIKey, checkAPIPermission } from "@common/utilities/connections/torn-api/api-key.ts";
	import { loadDatabase } from "@common/utilities/storage/database.ts";
	import { TORNTOOLS_PRIVACY_POLICY } from "@common/utilities/torn.ts";
	import { sleep, TO_MILLIS } from "@common/utilities/utilities.ts";
	import { Button } from "@svelte/components/ui/button";
	import { Card, CardContent, CardHeader, CardTitle } from "@svelte/components/ui/card";
	import { Input } from "@svelte/components/ui/input";
	import { replace } from "svelte-spa-router";
	import { browser } from "wxt/browser";
	import { settingsStore } from "../../stores/database-store.svelte.ts";
	import { getStartupPath } from "../../tabs.ts";

	let apiKey = $state("");
	let error = $state("");
	let permissionError = $state("");
	let saving = $state(false);

	async function setApiKey() {
		error = "";
		permissionError = "";
		saving = true;

		try {
			const { access } = await checkAPIPermission(apiKey.trim());
			if (!access) {
				permissionError = "TornTools needs a Limited Access key. This key does not have the correct API level.";
				setTimeout(() => {
					permissionError = "";
				}, 10 * TO_MILLIS.SECONDS);
				return;
			}

			await changeAPIKey(apiKey.trim());
			while (!(await loadDatabase(true)).userdata.timestamp) {
				await sleep(TO_MILLIS.SECONDS);
			}
			await replace(getStartupPath($settingsStore, true));
		} catch (caughtError) {
			error = (caughtError as { error?: string; message?: string })?.error ?? (caughtError as Error).message ?? "Unable to save API key.";
		} finally {
			saving = false;
		}
	}

	function openApiPage() {
		void browser.tabs.update({ url: "https://www.torn.com/preferences.php#tab=api" });
	}

	function openImport() {
		window.open(browser.runtime.getURL("/options.html#/export"));
	}
</script>

<Card size="sm" class="rounded-lg">
	<CardHeader class="px-4">
		<CardTitle class="text-base">Welcome to Torn<span class="text-primary">Tools</span></CardTitle>
	</CardHeader>
	<CardContent class="space-y-3 px-4">
		<div class="space-y-1.5">
			<label for="api-key" class="text-xs font-medium">Please enter your API key:</label>
			<Input id="api-key" bind:value={apiKey} type="text" autocomplete="off" onkeydown={(event) => event.key === "Enter" && void setApiKey()} />
		</div>

		{#if error}
			<div class="border-destructive/30 bg-destructive/10 text-destructive rounded-md border px-2 py-1.5 text-xs">{error}</div>
		{/if}
		{#if permissionError}
			<div class="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1.5 text-xs text-amber-700 dark:text-amber-300">{permissionError}</div>
		{/if}

		<div class="flex gap-2">
			<Button size="sm" class="h-8 flex-1" onclick={setApiKey} disabled={saving || !apiKey.trim()}>{saving ? "Setting..." : "Set"}</Button>
			<Button size="sm" variant="secondary" class="h-8 flex-1" onclick={openApiPage}>Key page</Button>
		</div>

		<div class="text-muted-foreground text-xs">TornTools needs a <span class="text-amber-600 dark:text-amber-300">Limited Access</span> key.</div>

		<Button size="sm" variant="outline" class="h-8 w-full" onclick={openImport}>Import previous settings</Button>
		<a
			class="text-muted-foreground hover:text-foreground block text-xs hover:underline"
			target="_blank"
			rel="noreferrer"
			href={browser.runtime.getURL("/tos.html")}
		>
			Terms of Service
		</a>
		<a class="text-muted-foreground hover:text-foreground block text-xs hover:underline" target="_blank" rel="noreferrer" href={TORNTOOLS_PRIVACY_POLICY}>
			Privacy policy
		</a>
	</CardContent>
</Card>
