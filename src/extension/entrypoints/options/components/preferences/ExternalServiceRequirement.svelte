<script lang="ts">
	import { Badge } from "@svelte/components/ui/badge";
	import * as Tooltip from "@svelte/components/ui/tooltip";
	import { SERVICE_DETAILS } from "./external-service-requirement.ts";
	import type { ExternalService } from "./external-service-requirement.ts";

	interface ExternalServiceRequirementProps {
		services: readonly ExternalService[];
	}

	let { services }: ExternalServiceRequirementProps = $props();

	const requiredServices = $derived(services.map((service) => SERVICE_DETAILS[service]));
	const serviceNames = $derived(requiredServices.map((service) => service.name).join(", "));
</script>

<Tooltip.Root>
	<Tooltip.Trigger
		type="button"
		class="border-border bg-muted/30 text-muted-foreground flex items-center gap-1 rounded-md border border-dashed px-2 py-1 text-xs"
	>
		<span class="text-[10px] uppercase">Requires</span>
		<span class="flex gap-1">
			{#each requiredServices as service (service.name)}
				<Badge variant="outline" class="h-4 px-1.5 text-[8px]">
					{#if "icon" in service}
						<img src={service.icon} alt={service.name} class="w-6" />
					{:else}
						{service.name}
					{/if}
				</Badge>
			{/each}
		</span>
	</Tooltip.Trigger>
	<Tooltip.Content>At least one of the following external services need to be enabled: {serviceNames}</Tooltip.Content>
</Tooltip.Root>
