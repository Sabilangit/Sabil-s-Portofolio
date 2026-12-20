<script lang="ts">
	let {
		text,
		active = false,
		class: className = ''
	}: {
		text: string;
		active?: boolean;
		class?: string;
	} = $props();

	let chars = $derived(Array.from(text));
</script>

<span class={`slot-text ${className}`} class:is-active={active} aria-label={text}>
	{#each chars as ch, i (i + ch)}
		<span class="slot-col" aria-hidden="true" style:--i={i}>
			<span class="slot-reel">
				<span>{ch === ' ' ? '\u00A0' : ch}</span>
				<span>{ch === ' ' ? '\u00A0' : ch}</span>
			</span>
		</span>
	{/each}
</span>

<style>
	.slot-text {
		display: inline-flex;
		flex-wrap: nowrap;
		line-height: 1.04;
	}
	.slot-col {
		display: inline-block;
		overflow: hidden;
		height: 1.04em;
		vertical-align: top;
	}
	.slot-reel {
		display: flex;
		flex-direction: column;
		transform: translateY(0%);
		transition: transform 0.46s cubic-bezier(0.22, 1, 0.36, 1);
		transition-delay: calc(var(--i) * 18ms);
	}
	.slot-reel span {
		display: block;
		height: 1.04em;
		line-height: 1.04em;
	}
	.slot-text.is-active .slot-reel {
		transform: translateY(-50%);
	}
	@media (prefers-reduced-motion: reduce) {
		.slot-reel {
			transition: none;
		}
		.slot-text.is-active .slot-reel {
			transform: translateY(0%);
		}
	}
</style>
