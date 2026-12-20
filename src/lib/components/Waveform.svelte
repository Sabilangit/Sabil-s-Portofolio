<script lang="ts">
	import peaks from '#lib/peaks.json';
	let {
		bill = 0,
		count = 80,
		progress = 0
	}: { bill?: number; count?: number; progress?: number } = $props();
	const bars = $derived.by(() => {
		const values = peaks[bill];
		const step = values.length / count;
		return Array.from({ length: count }, (_, i) =>
			Math.max(4, ...values.slice(i * step, (i + 1) * step))
		);
	});
</script>

{#each bars as height, i (i)}
	<i style:height={height + '%'} class:lit={i / count < progress}></i>
{/each}
