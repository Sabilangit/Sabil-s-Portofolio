<script lang="ts">
	import { ui, t } from '#lib/ui.svelte';

	const team = [
		{ name: 'Alya', values: [95, 100, 90] },
		{ name: 'Dika', values: [75, 80, 85] },
		{ name: 'Rani', values: [85, 100, 80] }
	];
	import { metrics } from '#lib/showcase';
	let { personIndex = $bindable() }: { personIndex: number } = $props();
	let member = $derived(team[personIndex]);
	let score = $derived(
		metrics.reduce((sum, metric, i) => sum + member.values[i] * metric.weight, 0) / 100
	);
</script>

<div class="device">
	<div class="browser">
		<div class="chrome" aria-hidden="true">
			<i></i><i></i><i></i>
			<span>kontribusi-q.vercel.app</span>
		</div>
		<div class="report">
			<div class="report-title">
				<span><i>Q</i> KontribusiQ</span>
				<small>{t('Sample data', 'Data contoh')}</small>
			</div>
			<h4>{t('Contribution report', 'Laporan kontribusi')}</h4>
			<div class="members" role="group" aria-label={t('Select member', 'Pilih anggota')}>
				{#each team as person, i (person.name)}
					<button data-member={i} aria-pressed={person === member} onclick={() => (personIndex = i)}>
						<span aria-hidden="true">{person.name[0]}</span>{person.name}
					</button>
				{/each}
			</div>
			<div class="results" aria-live="polite" aria-atomic="true">
				<div class="donut" style:--total={score + '%'}>
					{#key member}
						<div><b>{score}</b>{t(`${member.name}’s score`, `Skor ${member.name}`)}</div>
					{/key}
				</div>
				<div>
					{#each metrics as metric, i (metric.en)}
						<div class="metric">
							{metric[ui.lang]} <small>× {metric.weight}%</small>
							<b>{member.values[i]}</b>
							<div><span style:transform={`scaleX(${member.values[i] / 100})`}></span></div>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
</div>
<div class="math" aria-live="polite">
	{metrics.map((metric, i) => `${member.values[i]} × ${metric.weight}%`).join(' + ')} = {score}
</div>

<style>
	.browser {
		border-radius: 4cqw;
		overflow: hidden;
		color: var(--ink);
		background: #f7f9fc;
		box-shadow:
			0 7cqw 14cqw #00052177,
			0 0 0 0.4cqw #fff9;
		transform: perspective(230cqw) rotateY(-5deg) rotateZ(1.2deg);
		--ink: #101929;
		--soft: #556276;
	}
	.chrome,
	.report-title,
	.report-title span,
	.metric {
		display: flex;
		align-items: center;
	}
	.chrome {
		background: #e9eef6;
		gap: 1cqw;
		padding: 1.9cqw 3cqw;
		position: relative;
	}
	.chrome i {
		background: #ff766e;
		width: 1.6cqw;
		height: 1.6cqw;
		border-radius: 50%;
	}
	.chrome i + i {
		background: #f8bf42;
	}
	.chrome i + i + i {
		background: #44c890;
	}
	.chrome span {
		color: #4b5b76;
		font-size: 2.1cqw;
		line-height: 1.25;
		text-align: center;
		padding: 0.8cqw 9cqw;
		background: #ffffffc9;
		border-radius: 1.3cqw;
		margin-left: 16cqw;
	}
	.report {
		padding: 3.6cqw 5cqw 5cqw;
		font-size: 2.5cqw;
	}
	.report-title {
		justify-content: space-between;
	}
	.report-title span {
		font-size: 3cqw;
		font-weight: 680;
		letter-spacing: -0.05em;
		gap: 1.1cqw;
	}
	.report-title i {
		background: #2254ee;
		color: white;
		display: grid;
		place-items: center;
		width: 4.9cqw;
		height: 4.9cqw;
		border-radius: 1.4cqw;
		font-style: normal;
	}
	.report-title small {
		font-size: 2.2cqw;
		color: var(--soft);
	}
	.report h4 {
		line-height: 1;
		font-size: 5cqw;
		font-weight: 610;
		letter-spacing: -0.05em;
		margin: 4.5cqw 0 3cqw;
	}
	.members {
		gap: 1.25cqw;
		margin: 0 0 3cqw;
		display: flex;
		align-items: center;
	}
	.members button {
		flex: 1;
		border-radius: 2cqw;
		font-weight: 550;
		gap: 1.5cqw;
		background: white;
		border: 0.2cqw solid #e1e5ed;
		padding: 1.2cqw 0;
		font-size: 2.8cqw;
	}
	.members span {
		display: grid;
		place-items: center;
		width: 5.3cqw;
		height: 5.3cqw;
		border-radius: 50%;
		background: #e5e9f6;
		color: #2a3965;
		font-size: 2.5cqw;
	}
	.members button[aria-pressed='true'] {
		background: #e7edff;
		color: #143bb3;
		border-color: #4163f7;
	}
	.members button[aria-pressed='true'] span {
		background: #2655ed;
		color: white;
	}
	.results {
		display: grid;
		grid-template-columns: 35% 58%;
		gap: 7%;
		align-items: center;
		background: white;
		border-radius: 2.6cqw;
		padding: 4cqw;
		border: 1px solid #e3e9f0;
	}
	.donut {
		border-radius: 50%;
		background: conic-gradient(#1f58fa var(--total), #e7ecfa 0);
		padding: 2.9cqw;
		aspect-ratio: 1;
	}
	.donut div {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
		background: white;
		border-radius: 50%;
		font-size: 2.4cqw;
		color: #4b596e;
		animation: pop 0.42s var(--ease-out);
	}
	.donut b {
		color: var(--ink);
		font-size: 7.2cqw;
		line-height: 1.05;
		letter-spacing: -0.055em;
	}
	.metric {
		flex-wrap: wrap;
		gap: 1cqw;
		font-size: 2.45cqw;
		font-weight: 530;
	}
	.metric + .metric {
		margin-top: 2.5cqw;
	}
	.metric small {
		font-size: 2.24cqw;
		color: #556276;
		font-weight: 440;
	}
	.metric b {
		margin-left: auto;
	}
	.metric div {
		width: 100%;
		background: #e8edf5;
		border-radius: 1cqw;
	}
	.metric span {
		display: block;
		height: 1.4cqw;
		background: #2456fa;
		border-radius: 1cqw;
		transition: transform 0.38s var(--ease);
		transform-origin: left;
	}
	.metric:nth-child(2) span {
		background: #00ad8e;
	}
	.metric:nth-child(3) span {
		background: #f3a63b;
	}
	@keyframes pop {
		from {
			transform: scale(0.78);
		}
	}
	@media (hover: hover) {
		.members button:hover {
			transform: translateY(-1px) scale(1.04);
		}
	}

	.report-title small,
	.metric small,
	.chrome span {
		font-size: max(12px, 2.24cqw);
	}
	.metric,
	.donut div,
	.members button {
		font-size: max(13px, 2.65cqw);
	}
	.members button {
		min-height: 44px;
	}
	@media (max-width: 700px) {
		.browser {
			transform: none;
		}
		.chrome span {
			margin-left: auto;
			margin-right: auto;
			font-size: 11px;
		}
		.report-title span {
			font-size: 14px;
		}
		.report-title i {
			height: 24px;
			width: 24px;
		}
		.report h4 {
			font-size: 19px;
		}
		.results {
			grid-template-columns: 1fr;
			gap: 16px;
		}
		.donut {
			width: 35%;
			margin: auto;
			padding: 2cqw;
		}
		.donut b {
			font-size: 8.5cqw;
		}
		.members span {
			display: none;
		}
		.metric {
			font-size: 14px;
		}
		.metric small {
			font-size: 13px;
		}
	}
	@media (max-width: 370px) {
		.donut div {
			font-size: 11px;
		}
	}
</style>
