<script lang="ts">
	import { metrics, arrowNavigation } from '#lib/showcase';
	import { ui, t } from '#lib/ui.svelte';
	import { team } from '#lib/signature';
	let { change }: { change: (i: number) => void } = $props();
	let person = $state(0);
	let member = $derived(team[person]);
	let parts = $derived(metrics.map((m, j) => (member.values[j] * m.weight) / 100));
	let score = $derived(parts.reduce((sum, part) => sum + part, 0));
</script>

<div class="members" role="group" aria-label={t('Select member', 'Pilih anggota')}>
	{#each team as user, i (user.name)}
		<button
			data-person={i}
			aria-pressed={person === i}
			onkeydown={arrowNavigation}
			onclick={() => {
				person = i;
				change(i);
			}}
		>
			{user.name}
		</button>
	{/each}
	<small>{t('Sample data', 'Data contoh')}</small>
</div>
<div class="calc" aria-live="polite" aria-atomic="true">
	<div>
		{#each metrics as m, j (m.id)}
			<div class="metric" style:--order={j}>
				<i></i>{m[ui.lang]}<span class="factor">{member.values[j]} × {m.weight}%</span>{#key person}<b>
						{parts[j]}
					</b>{/key}
			</div>
		{/each}
	</div>
	<div class="score">
		{#key person}<b>{score}</b>{/key}<small>{t('Score', 'Skor')} / 100</small>
	</div>
</div>
