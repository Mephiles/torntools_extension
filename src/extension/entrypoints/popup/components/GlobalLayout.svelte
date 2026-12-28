<script lang="ts">
	import { exposeDebugObjects } from "@common/utilities/pages-debug.ts";
	import { Button } from "@svelte/components/ui/button/index.ts";
	import { Toaster } from "@svelte/components/ui/sonner";
	import * as Tooltip from "@svelte/components/ui/tooltip";
	import { ModeWatcher, setMode } from "mode-watcher";
	import type { Snippet } from "svelte";
	import { link, router } from "svelte-spa-router";
	import active from "svelte-spa-router/active";
	import { browser } from "wxt/browser";
	import { registerExtensionContext } from "@/runtime/extension-context.ts";
	import { BACKGROUND_SERVICE } from "@/services/proxy-services.ts";
	import { apiStore, settingsStore } from "../stores/database-store.svelte.ts";
	import { getEnabledPopupTabs } from "../tabs.ts";

	const { children }: { children: Snippet } = $props();

	let showNavigation = $derived(router.location !== "/initialize");
	let enabledTabs = $derived(getEnabledPopupTabs($settingsStore));
	let popupWidth = $state(432);

	onMount(() => {
		registerExtensionContext();
		exposeDebugObjects(BACKGROUND_SERVICE);
		popupWidth = Math.min(432, screen.availWidth);

		const unsubscribeTheme = settingsStore.subscribe((settings) => {
			const pageTheme = settings?.themes?.pages;
			if (!pageTheme) return;

			setMode(pageTheme === "default" ? "system" : pageTheme);
		});

		return () => {
			unsubscribeTheme();
		};
	});
</script>

<ModeWatcher track={false} />
<Toaster richColors />

<Tooltip.Provider>
	<div class="bg-background text-foreground min-h-60" style:width={`${popupWidth}px`} style:min-width={`${popupWidth}px`}>
		{#if $apiStore?.torn?.error}
			<div class="border-destructive/30 bg-destructive/10 text-destructive border-b px-3 py-2 text-xs">
				{$apiStore.torn.error}
			</div>
		{/if}

		{#if showNavigation}
			<div class="border-border border-b p-1">
				<nav class="flex items-center gap-1 overflow-x-auto">
					{#if $apiStore?.torn?.key}
						{#each enabledTabs as tab (tab.path)}
							<a
								use:link
								use:active={{ path: tab.path, className: "bg-primary text-primary-foreground hover:bg-primary/90" }}
								href={tab.path}
								class="hover:bg-accent hover:text-accent-foreground rounded-sm px-1 py-0.5 text-xs whitespace-nowrap transition-colors"
							>
								{tab.label}
							</a>
						{/each}
					{/if}
					<Button variant="ghost" size="sm" class="ml-auto h-5 px-1 py-0.5 text-xs" onclick={() => browser.runtime.openOptionsPage()}>
						Settings
					</Button>
				</nav>
			</div>
		{/if}

		<main class="overflow-y-auto p-3">
			{@render children()}
		</main>
	</div>
</Tooltip.Provider>
