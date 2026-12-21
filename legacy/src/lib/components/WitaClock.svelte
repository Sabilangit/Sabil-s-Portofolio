<script lang="ts">
	import NumberFlow, { NumberFlowGroup } from '@number-flow/svelte';
	import { clock } from '#lib/clock.svelte';

	let {
		showSeconds = false,
		fallback = '',
		prefix = ''
	}: {
		showSeconds?: boolean;
		fallback?: string;
		prefix?: string;
	} = $props();
</script>

{#if clock.hours !== null && clock.minutes !== null}
	{#if prefix}{prefix}{/if}<span class="wita-clock">
		<NumberFlowGroup>
			<NumberFlow value={clock.hours} format={{ minimumIntegerDigits: 2 }} />
			<span aria-hidden="true">:</span>
			<NumberFlow value={clock.minutes} format={{ minimumIntegerDigits: 2 }} />
			{#if showSeconds && clock.seconds !== null}
				<span aria-hidden="true">:</span>
				<NumberFlow value={clock.seconds} format={{ minimumIntegerDigits: 2 }} />
			{/if}
		</NumberFlowGroup>
		<span>&nbsp;WITA</span>
	</span>
{:else if fallback}
	{fallback}
{/if}

<style>
	.wita-clock {
		display: inline-flex;
		align-items: baseline;
		font-variant-numeric: tabular-nums;
	}
</style>
