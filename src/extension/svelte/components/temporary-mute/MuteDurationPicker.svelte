<script lang="ts">
	import { getMaxMuteAmount, parseMuteDuration } from "@common/utils/functions/notification-mute";
	import type { MuteUnit } from "@common/utils/functions/notification-mute";
	import { TO_MILLIS } from "@common/utils/functions/utilities";
	import { Button } from "@svelte/components/ui/button";
	import { Input } from "@svelte/components/ui/input";
	import * as Select from "@svelte/components/ui/select";

	interface MuteDurationPickerProps {
		onmute: (duration: number) => void;
	}

	let { onmute }: MuteDurationPickerProps = $props();

	let amount = $state("");
	let unit = $state<MuteUnit>("hours");

	const customDuration = $derived(parseMuteDuration(amount, unit));
	const maxAmount = $derived(getMaxMuteAmount(unit));

	function muteCustom() {
		if (customDuration === null) return;

		onmute(customDuration);
	}
</script>

<div class="grid gap-1">
	<Button variant="outline" size="sm" onclick={() => onmute(30 * TO_MILLIS.MINUTES)}>30 minutes</Button>
	<Button variant="outline" size="sm" onclick={() => onmute(TO_MILLIS.HOURS)}>1 hour</Button>
</div>

<div class="flex items-center gap-1">
	<Input
		type="number"
		class="with-number-wheel h-7"
		min={1}
		max={maxAmount}
		step={1}
		placeholder="Custom"
		aria-label="Custom mute duration"
		value={amount}
		oninput={(event) => (amount = event.currentTarget.value)}
		onkeydown={(event) => event.key === "Enter" && muteCustom()}
	/>

	<Select.Root
		type="single"
		value={unit}
		onValueChange={(value) => {
			if (value === "hours" || value === "minutes") unit = value;
		}}
	>
		<Select.Trigger size="sm" class="w-24 shrink-0" aria-label="Custom mute unit">
			{unit === "hours" ? "Hours" : "Minutes"}
		</Select.Trigger>
		<Select.Content>
			<Select.Item value="hours" label="Hours">Hours</Select.Item>
			<Select.Item value="minutes" label="Minutes">Minutes</Select.Item>
		</Select.Content>
	</Select.Root>

	<Button size="sm" disabled={customDuration === null} onclick={muteCustom}>Mute</Button>
</div>
