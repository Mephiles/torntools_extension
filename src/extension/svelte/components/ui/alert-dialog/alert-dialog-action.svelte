<script lang="ts">
	import { buttonVariants } from "@svelte/components/ui/button/index.ts";
	import type { ButtonVariant, ButtonSize } from "@svelte/components/ui/button/index.ts";
	import { cn } from "@svelte/utils.ts";
	import { AlertDialog as AlertDialogPrimitive } from "bits-ui";

	let {
		ref = $bindable(null),
		class: className,
		variant = "default",
		size = "default",
		...restProps
	}: AlertDialogPrimitive.ActionProps & {
		variant?: ButtonVariant;
		size?: ButtonSize;
	} = $props();
</script>

<AlertDialogPrimitive.Action bind:ref data-slot="alert-dialog-action" class={cn(buttonVariants({ variant, size }), "", className)} {...restProps} />
