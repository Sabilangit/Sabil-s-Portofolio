<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { ArrowUp, ArrowUpRight, Check, Copy, Plus } from '@lucide/svelte';
	import { contact, projects, toolkit, processSteps } from '#lib/data';
	import { arrowNavigation, type ProjectLink } from '#lib/showcase';
	import { ui, t } from '#lib/ui.svelte';
	import { useWitaClock } from '#lib/clock.svelte';
	import WitaClock from './WitaClock.svelte';
	import Waveform from './Waveform.svelte';

	let { follow }: { follow: ProjectLink } = $props();
	let current = $state(0);
	let step = $derived(processSteps[current]);
	let status = $state<'copied' | 'manual' | null>(null);
	let timer: ReturnType<typeof setTimeout>;
	let address: HTMLSpanElement;
	async function copy() {
		try {
			await navigator.clipboard.writeText(contact.email);
			status = 'copied';
		} catch {
			const range = document.createRange();
			range.selectNodeContents(address);
			window.getSelection()?.removeAllRanges();
			window.getSelection()?.addRange(range);
			status = 'manual';
		}
		clearTimeout(timer);
		timer = setTimeout(() => (status = null), 2300);
	}
	onMount(useWitaClock);
	onDestroy(() => clearTimeout(timer));
</script>

{#snippet related(name: string)}
	{@const item = projects.find((p) => p.name === name)}
	{#if item}<a href={'#' + item.showcase.scene} onclick={(event) => follow(event, item.showcase.scene)}>
			{name}
			<ArrowUpRight />
		</a>
	{:else if name === 'Portfolio'}<a href="#top">Portfolio <ArrowUp /></a>{/if}
{/snippet}

<section class="wrap split" id="toolkit">
	<div class="aside">
		<h2>Toolkit</h2>
		<p>
			{t(
				'Pick a field to see the tools I use and the work behind them.',
				'Pilih bidang untuk melihat alat yang saya pakai dan proyek terkait.'
			)}
		</p>
	</div>
	<div class="list">
		{#each toolkit as group, i (group.label.en)}
			<details open={i === 0}>
				<summary>
					{group.label[ui.lang]}
					<span class="minis" aria-hidden="true">
						{#each group.items as tool (tool.name)}<img
								src={asset(tool.icon)}
								alt=""
								loading="lazy"
								width="24"
								height="24"
							/>{/each}
					</span><Plus />
				</summary>
				<p>{group.note[ui.lang]}</p>
				<div class="spec">{group.items.map((tool) => tool.name).join('　/　')}</div>
				<div class="related">
					{#each group.usedIn as name (name)}{@render related(name)}{/each}
				</div>
			</details>
		{/each}
	</div>
</section>

<section class="paper" id="process">
	<div class="wrap">
		<div class="label">{t('Process', 'Proses')}</div>
		<h2>{t('From problem to app.', 'Dari masalah ke aplikasi.')}</h2>
		<div class="steps" role="group" aria-label={t('Process', 'Proses')}>
			{#each processSteps as item, i (item.en[0])}
				<button
					data-step={i}
					aria-pressed={current === i}
					onkeydown={arrowNavigation}
					onclick={() => (current = i)}
				>
					<span>0{i + 1}</span>{item[ui.lang][0]}
				</button>
			{/each}
		</div>
		<div class="reason" aria-live="polite">
			{#key current}<div>
					<p>{step[ui.lang][1]}</p>
					{@render related(step.project)}
				</div>{/key}
		</div>
	</div>
</section>

<section class="wrap split" id="about">
	<div class="aside">
		<h2>{t('About me', 'Tentang saya')}</h2>
		<p>Banjarbaru　·　<WitaClock fallback="WITA (UTC+8)" /></p>
	</div>
	<div class="bio">
		<p>
			{t(
				'I’m Sabil, an Information Technology student at UIN Antasari. I like building apps that keep working when the connection drops.',
				'Saya Sabil, mahasiswa Teknologi Informasi di UIN Antasari. Saya suka membuat aplikasi yang tetap berguna saat koneksi putus.'
			)}
		</p>
		<p>
			{t(
				'My two Android apps help children learn about money and express everyday needs. I’m also developing KontribusiQ with a teammate.',
				'Dua aplikasi Android saya membantu anak belajar mengenal uang dan menyampaikan kebutuhan sehari-hari. Sekarang saya juga mengembangkan KontribusiQ bersama satu rekan.'
			)}
		</p>
	</div>
</section>

<footer id="contact">
	<div class="wrap">
		<div class="label">{t('Contact', 'Kontak')}</div>
		<h2>{t('Let’s talk.', 'Mari ngobrol.')}</h2>
		<p>
			{t(
				'Open to freelance web and Android work, internships and technical collaborations.',
				'Terbuka untuk proyek web dan Android, magang, serta kolaborasi teknis.'
			)}
		</p>
		<div class="direct">
			<a href={'mailto:' + contact.email}>
				<span bind:this={address}>{contact.email}</span>
				<ArrowUpRight />
			</a>
			<button id="copy" aria-label={t('Copy email', 'Salin email')} onclick={copy}>
				{#if status === 'copied'}<Check />{:else}<Copy />{/if}
			</button>
			<span role="status">
				{status === 'copied'
					? t('Copied', 'Disalin')
					: status === 'manual'
						? t('Copy manually', 'Salin manual')
						: ''}
			</span>
		</div>
		<div class="endwave" aria-hidden="true"><Waveform count={180} /></div>
		<div class="bottom">
			© 2026 Sabil Ahmad
			<a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight /></a>
			<a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight /></a>
			<a href="#top" aria-label={t('Back to top', 'Ke atas')}><ArrowUp /></a>
		</div>
	</div>
</footer>
