<script lang="ts">
	import { toggleVariants } from "@svelte/components/ui/toggle/helper.ts";
	import type { ToggleSize, ToggleVariant } from "@svelte/components/ui/toggle/helper.ts";
	import { cn } from "@svelte/utils.ts";
	import { Toggle as TogglePrimitive } from "bits-ui";

	let {
		ref = $bindable(null),
		pressed = $bindable(false),
		class: className,
		size = "default",
		variant = "default",
		...restProps
	}: TogglePrimitive.RootProps & {
		variant?: ToggleVariant;
		size?: ToggleSize;
	} = $props();
</script>

<TogglePrimitive.Root bind:ref bind:pressed data-slot="toggle" class={cn(toggleVariants({ variant, size }), className)} {...restProps} />
