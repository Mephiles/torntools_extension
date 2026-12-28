<script lang="ts">
	import { ttStorage } from "@common/utilities/context.ts";
	import { formatDate, formatTime } from "@common/utilities/formatting.ts";
	import { formatMuteRemaining, isMuteActive } from "@common/utilities/notification-mute.ts";
	import type { DatabaseSettings } from "@common/utilities/storage/database.ts";
	import { Button } from "@svelte/components/ui/button";
	import * as Popover from "@svelte/components/ui/popover";
	import BellSimpleSlashIcon from "phosphor-svelte/lib/BellSimpleSlashIcon";
	import BellZIcon from "phosphor-svelte/lib/BellZIcon";
	import { onMount } from "svelte";
	import MuteDurationPicker from "./MuteDurationPicker.svelte";

	interface TemporaryMuteProps {
		settings: DatabaseSettings | undefined;
		compact?: boolean;
	}

	let { settings, compact = false }: TemporaryMuteProps = $props();

	let now = $state(Date.now());
	let open = $state(false);

	onMount(() => {
		const interval = window.setInterval(() => {
			now = Date.now();
		}, 1000);

		return () => window.clearInterval(interval);
	});

	const mutedUntil = $derived(settings?.notifications?.mutedUntil ?? null);
	const muted = $derived(isMuteActive(mutedUntil, now));
	const remaining = $derived(mutedUntil === null ? "" : formatMuteRemaining(mutedUntil - now));
	const enabled = $derived(!!settings?.notifications?.types?.global);
	const disabled = $derived(!enabled && !muted);

	const title = $derived.by(() => {
		if (disabled) return "Notifications are disabled";
		if (mutedUntil === null || !muted) return "Mute notifications temporarily";

		const end = new Date(mutedUntil);
		const today = new Date(now);
		const time = formatTime(end, { type: "normal", hideSeconds: true });
		if (end.toDateString() === today.toDateString()) return `Muted until ${time}`;

		return `Muted until ${time} ${formatDate(end, { showYear: end.getFullYear() !== today.getFullYear() })}`;
	});

	function handleTrigger(event: MouseEvent) {
		event.preventDefault();

		if (muted) {
			void unmute();
			return;
		}

		open = !open;
	}

	async function mute(duration: number) {
		open = false;
		await ttStorage.change({ settings: { notifications: { mutedUntil: Date.now() + duration } } });
	}

	async function unmute() {
		open = false;
		await ttStorage.change({ settings: { notifications: { mutedUntil: null } } });
	}
</script>

<Popover.Root bind:open>
	<div class={compact ? "flex items-center gap-1" : "flex items-center justify-between gap-2"} {title}>
		{#if muted}
			<span class="text-xs whitespace-nowrap" class:text-muted-foreground={!compact}>
				{#if compact}
					Muted {remaining}
				{:else}
					Muted for another {remaining}
				{/if}
			</span>
		{:else if !compact}
			<span class="text-muted-foreground text-xs">Pause all notifications for a while.</span>
		{/if}

		<Popover.Trigger {disabled}>
			{#snippet child({ props })}
				<Button
					{...props}
					variant={muted ? "secondary" : "outline"}
					size={compact ? "icon-sm" : "sm"}
					class={compact ? "" : "gap-1"}
					{disabled}
					onclick={handleTrigger}
					aria-label={title}
				>
					{#if muted}
						<BellSimpleSlashIcon />
					{:else}
						<BellZIcon />
					{/if}
					{#if !compact}
						<span>{muted ? "Unmute" : "Mute temporarily"}</span>
					{/if}
				</Button>
			{/snippet}
		</Popover.Trigger>
	</div>

	<Popover.Content align="end" collisionPadding={8} class="w-64">
		{#if open}
			<MuteDurationPicker onmute={(duration) => void mute(duration)} />
		{/if}
	</Popover.Content>
</Popover.Root>
