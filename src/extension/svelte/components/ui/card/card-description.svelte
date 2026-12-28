<script lang="ts">
	import { cn } from "@svelte/utils.ts";
	import type { WithElementRef } from "@svelte/utils.ts";
	import type { HTMLAttributes } from "svelte/elements";

	let { ref = $bindable(null), class: className, children, ...restProps }: WithElementRef<HTMLAttributes<HTMLParagraphElement>> = $props();
</script>

<p bind:this={ref} data-slot="card-description" class={cn("text-muted-foreground text-sm", className)} {...restProps}>
	{@render children?.()}
</p>
