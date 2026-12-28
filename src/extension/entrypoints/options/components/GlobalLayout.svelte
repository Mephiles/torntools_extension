<script lang="ts">
	import { exposeDebugObjects } from "@common/utilities/pages-debug.ts";
	import { BACKGROUND_SERVICE } from "@extension/services/proxy-services.ts";
	import { Separator } from "@svelte/components/ui/separator";
	import { Toaster } from "@svelte/components/ui/sonner";
	import * as Tooltip from "@svelte/components/ui/tooltip";
	import { ModeWatcher, setMode } from "mode-watcher";
	import { onMount } from "svelte";
	import type { Snippet } from "svelte";
	import { link } from "svelte-spa-router";
	import active from "svelte-spa-router/active";
	import { registerExtensionContext } from "@/runtime/extension-context.ts";
	import { initializeDatabaseStore, settingsStore } from "../stores/database-store.svelte.ts";

	const { children }: { children: Snippet } = $props();

	const navigation = [
		{ name: "Changelog", path: "/changelog" },
		{ name: "Preferences", path: "/preferences", activePath: /^\/preferences(?:\/.*)?$/ },
		{ name: "Export", path: "/export" },
		{ name: "About", path: "/about" },
	];

	onMount(() => {
		registerExtensionContext();
		exposeDebugObjects(BACKGROUND_SERVICE);
		initializeDatabaseStore();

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
	<div class="flex min-h-screen flex-col">
		<header class="flex items-center justify-center gap-5 px-5 py-2">
			<nav aria-label="Primary">
				<ul class="flex gap-4">
					{#each navigation as item (item.path)}
						<li>
							<a
								use:link
								use:active={{
									path: item.activePath ?? item.path,
									className: "bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-900",
								}}
								href={item.path}
								class="rounded px-2 py-1 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
							>
								{item.name}
							</a>
						</li>
					{/each}
				</ul>
			</nav>
			<div class="h-6 w-px bg-gray-300 dark:bg-gray-600"></div>
			<nav aria-label="Related pages">
				<ul class="flex gap-4">
					<li>
						<a
							href="/targets.html"
							target="_blank"
							rel="noopener noreferrer"
							class="rounded px-2 py-1 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
						>
							Targets
						</a>
					</li>
				</ul>
			</nav>
		</header>

		<Separator class="bg-gray-300 dark:bg-gray-600" />

		<main class="mx-auto w-full max-w-5xl p-8">
			{@render children()}
		</main>
	</div>
</Tooltip.Provider>
