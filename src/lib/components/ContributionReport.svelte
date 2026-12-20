<script lang="ts">
	import { ui, t } from '#lib/ui.svelte';

	const team = [
		{ name: 'Alya', values: [95, 100, 90] },
		{ name: 'Dika', values: [75, 80, 85] },
		{ name: 'Rani', values: [85, 100, 80] }
	];
	const metrics = [
		{ en: 'Tasks', id: 'Tugas', weight: 40 },
		{ en: 'Timeliness', id: 'Tepat waktu', weight: 20 },
		{ en: 'Peer review', id: 'Penilaian teman', weight: 40 }
	];

	let member = $state.raw(team[0]);
	let score = $derived(
		metrics.reduce((sum, metric, i) => sum + member.values[i] * metric.weight, 0) / 100
	);
</script>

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
			{#each team as person}
				<button aria-pressed={person === member} onclick={() => (member = person)}>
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
				{#each metrics as metric, i}
					<div class="metric">
						{metric[ui.lang]} <small>× {metric.weight}%</small>
						<b>{member.values[i]}</b>
						<div><span style:width={member.values[i] + '%'}></span></div>
					</div>
				{/each}
			</div>
		</div>
	</div>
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
		transform: perspective(230cqw) rotateY(calc(-8deg + var(--angle-y, 0deg)))
			rotateX(var(--angle-x, 0deg)) rotateZ(2.3deg);
		transition: transform 0.55s var(--ease-out);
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
		transition: width 0.38s var(--ease);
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
	@media (max-width: 750px) {
		.browser {
			transform: rotateZ(0);
		}

		.report {
			padding: 6cqw 4cqw;
		}
		.report h4 {
			font-size: 6cqw;
			margin: 6cqw 0 4cqw;
		}
		.report-title span,
		.members button {
			font-size: 3.6cqw;
		}
		.report-title small,
		.metric,
		.metric small,
		.donut div {
			font-size: 3cqw;
		}
		.members button {
			padding: 3cqw 0;
		}
		.members {
			margin-bottom: 5cqw;
		}
		.results {
			padding: 4.5cqw 3cqw;
		}
		.metric + .metric {
			margin-top: 4cqw;
		}
	}
</style>
