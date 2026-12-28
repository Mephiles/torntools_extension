<script lang="ts">
	import { formatNumber } from "@common/utilities/formatting.ts";
	import type { BattleStat } from "./models/battle-stat.ts";
	import type { SpecialGymsCalcResult } from "./stats-calculations.ts";

	interface BattleStatInfoProps {
		gymsData: SpecialGymsCalcResult;
		battleStat: BattleStat;
		marginTopPx?: number;
		type?: "required" | "allowed";
	}

	let { gymsData, battleStat, marginTopPx, type: propType }: BattleStatInfoProps = $props();
</script>

{#if gymsData.type === "success"}
	{@const type = propType ?? (gymsData.missing[battleStat] ? "required" : "allowed")}
	{@const value = type === "required" ? gymsData.missing[battleStat] : gymsData.missing[battleStat] + gymsData.available[battleStat]}
	<div class={type} style:margin-top="{marginTopPx}px">
		<span>{type === "required" ? "Required" : "Allowed"}:</span>
		<span>{formatNumber(value)}</span>
	</div>
{/if}

<style>
	.required {
		color: var(--tt-color-red);
	}

	.allowed {
		color: var(--tt-color-green);
	}
</style>
