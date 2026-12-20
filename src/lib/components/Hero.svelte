<script lang="ts">
	import { ArrowDown, ArrowUpRight, MapPin } from '@lucide/svelte';
	import { contact, projects } from '#lib/data';
	import { bills, icons, metrics, needs, type ProjectLink, type Scene } from '#lib/showcase';
	import { t } from '#lib/ui.svelte';
	import Mark from './Mark.svelte';
	import HintArrow from './HintArrow.svelte';
	import Waveform from './Waveform.svelte';
	let { active, bill, follow }: { active: Scene; bill: number; follow: ProjectLink } = $props();
	let preview = $state<Scene>();
	let shown = $derived(preview ?? active);
	let index = $derived(projects.findIndex((p) => p.showcase.scene === shown));
</script>

<section id="hello" class="wrap" aria-labelledby="name">
	<div class="intro">
		<div class="location"><MapPin /> Banjarbaru, Indonesia</div>
		<h1 id="name">Sabil<br /> Ahmad<span>.</span></h1>
		<p>
			{t(
				'Software developer building apps for the web and Android.',
				'Software developer yang membangun aplikasi web dan Android.'
			)}
		</p>
		<div class="actions">
			<a class="solid" href="#projects">{t('View work', 'Lihat proyek')} <ArrowDown /></a>
			<a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight /></a>
		</div>
	</div>
	<div class="object">
		<div class="unit">
			<svg class="cable" viewBox="0 0 500 180" aria-hidden="true" fill="none">
				<defs><path id="wire" d="M8 181C8 100 125 190 249 135S360 100 502 95" /></defs>
				<use href="#wire" stroke="#121310" stroke-width="16" /><use
					href="#wire"
					stroke="#494740"
					stroke-width="6"
					transform="translate(0,-3)"
					style="filter:blur(1.6px)"
				/>
			</svg>
			<div class="jack"></div>
			<div class="console">
				<div class="plate" aria-hidden="true">
					<Mark /> Sabilangit <small>SA–03</small>
					<div class="holes"></div>
				</div>
				<div class="lcd" aria-hidden="true">
					<div class="readout">
						<span>0{index + 1}　{projects[index].name}</span>
						<b>
							{shown === 'musa'
								? 'Rp' + bills[bill].amount.toLocaleString('id-ID')
								: shown === 'kompak'
									? t('I WANT…', 'AKU MAU…')
									: metrics.map((m) => m.weight).join('/')}
						</b><em>▮▮▮</em>
					</div>
					<div class="trace" class:tr1={shown === 'kompak'} class:tr2={shown === 'kontribusiq'}>
						{#if shown === 'musa'}<Waveform {bill} />
						{:else if shown === 'kompak'}
							{#each needs as need (need.id)}<need.icon />{/each}
						{:else}
							{#each metrics as metric (metric.id)}<span>{metric.weight}%</span>{/each}
						{/if}
					</div>
				</div>
				<div class="keys">
					{#each projects as project, i (project.name)}
						{@const scene = project.showcase.scene}
						{@const Icon = icons[scene]}
						<a
							href={'#' + scene}
							data-to={i}
							aria-label={t('Try ', 'Coba ') + project.name}
							onpointerenter={() => (preview = scene)}
							onpointerleave={() => (preview = undefined)}
							onfocus={() => (preview = scene)}
							onblur={() => (preview = undefined)}
							onclick={(event) => {
								preview = undefined;
								follow(event, scene);
							}}
						>
							<span><small>0{i + 1}</small><Icon />{project.name}</span>
						</a>
					{/each}
				</div>
				<div class="engraved" aria-hidden="true"><i></i> BANJARBARU　/　ID <b></b>WEB + ANDROID</div>
			</div>
		</div>
		<div class="instruction">{t('Press a key', 'Tekan satu tombol')}<HintArrow /></div>
	</div>
</section>
