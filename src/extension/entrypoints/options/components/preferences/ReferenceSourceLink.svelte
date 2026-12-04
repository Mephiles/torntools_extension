<script lang="ts">
	import ArrowSquareOutIcon from "phosphor-svelte/lib/ArrowSquareOutIcon";
	import type { Snippet } from "svelte";

	interface ReferenceSourceLinkProps {
		url: string;
		children: Snippet;
	}

	let { url, children }: ReferenceSourceLinkProps = $props();
</script>

<a href={url} target="_blank" rel="noreferrer" class="text-primary flex items-center gap-1 text-xs hover:underline">
	{@render children()}
	<ArrowSquareOutIcon aria-hidden="true" />
</a>
