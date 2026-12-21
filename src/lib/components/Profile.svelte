<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { asset } from '$app/paths';
	import { ArrowUp, ArrowUpRight, Plus, Copy } from '@lucide/svelte';
	import { ui, t } from '#lib/ui.svelte';
	import { toolkit, contact } from '#lib/data';
	import WitaClock from './WitaClock.svelte';
	import Mark from './Mark.svelte';
	import { useWitaClock } from '#lib/clock.svelte';
	let { process }: { process: () => void } = $props();
	let timer: ReturnType<typeof setTimeout>;
	let address: HTMLAnchorElement;
	let message = $state('');
	async function copy() {
		try {
			await navigator.clipboard.writeText(contact.email);
			message = t('Email copied', 'Email disalin');
		} catch {
			const range = document.createRange();
			range.selectNodeContents(address);
			window.getSelection()?.removeAllRanges();
			window.getSelection()?.addRange(range);
			message = t('Choose Copy or press Ctrl/Cmd+C', 'Pilih Salin atau tekan Ctrl/Cmd+C');
		}
		clearTimeout(timer);
		timer = setTimeout(() => (message = ''), 3200);
	}
	onMount(useWitaClock);
	onDestroy(() => clearTimeout(timer));
</script>

<section id="about" tabindex="-1">
	<div class="micro place">
		<i></i>Banjarbaru <span class="dash"></span><WitaClock fallback="WITA (UTC+8)" />
	</div>
	<h2>{t('One tap.', 'Satu ketukan.')}<br /><em>{t('Many ways.', 'Banyak cara.')}</em></h2>
	<div class="bio">
		<svg class="trace" viewBox="0 0 500 220" aria-hidden="true">
			<path
				d="M-50 171 C190 239 296 18 170 25 C50 33 205 245 312 169 S280 13 248 60 S345 202 505 104"
				fill="none"
				stroke="#2649ff"
				stroke-width="15"
				pathLength="1"
				stroke-linecap="round"
			/>
		</svg>
		<div>
			<p>
				{t(
					'I’m Sabil, an Information Technology student at UIN Antasari. I like building apps that stay useful when the connection drops.',
					'Saya Sabil, mahasiswa Teknologi Informasi di UIN Antasari. Saya suka membuat aplikasi yang tetap berguna saat koneksi putus.'
				)}
			</p>
			<p>
				{t(
					'In MUSA, one tap reads out a banknote. In KOMPAK, the same gesture helps a child ask for a drink.',
					'Di MUSA, satu ketukan menyuarakan nilai uang. Di KOMPAK, ketukan yang sama membantu anak bilang ingin minum.'
				)}
			</p>
			<button class="outline" id="process" onclick={process}>
				{t('How I work', 'Cara saya bekerja')}<Plus />
			</button>
		</div>
	</div>
</section>
<section id="toolkit" tabindex="-1">
	<div>
		<h2>Toolkit</h2>
		<p>
			{t(
				'Tools I use and the projects I use them in.',
				'Alat yang saya pakai dan proyek tempat saya menggunakannya.'
			)}
		</p>
	</div>
	<div>
		{#each toolkit as group, i (group.label.en)}
			<details open={i === 0}>
				<summary>
					{group.label[ui.lang]}<span class="minis">
						{#each group.items as tool (tool.name)}<img
								src={asset(tool.icon)}
								alt=""
								loading="lazy"
							/>{/each}
					</span><Plus />
				</summary>
				<div>
					<p>{group.note[ui.lang]}</p>
					<p>{group.items.map((tool) => tool.name).join(' · ')}</p>
					<div class="related">
						{#each group.usedIn as name (name)}<a
								href={'#' + (name === 'Portfolio' ? 'top' : name.toLowerCase())}
							>
								{name}<ArrowUpRight />
							</a>{/each}
					</div>
				</div>
			</details>
		{/each}
	</div>
</section>
<section id="contact" class="scene" tabindex="-1">
	<div class="txt">
		<div class="micro">{t('Contact', 'Kontak')}<span class="dash"></span>Banjarbaru</div>
		<h2>{t('Let’s', 'Ayo')}<br /> {t('talk.', 'ngobrol.')}</h2>
		<div class="mail">
			<a bind:this={address} href={'mailto:' + contact.email}>{contact.email}</a><button
				id="copy"
				aria-label={t('Copy email', 'Salin email')}
				onclick={copy}
			>
				<Copy />
			</button><span role="status">{message}</span>
		</div>
	</div>
	<div class="art art4">
		<img class="poster" alt="" src={asset('resonance/4.webp')} loading="lazy" />
	</div>
	<div class="actions">
		<a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub<ArrowUpRight /></a>
		<a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn<ArrowUpRight /></a>
	</div>
</section>
<div class="marquee" aria-hidden="true">
	<div class="track">
		{#each Array(2) as _, copy (copy)}<span>
				{t('One Tap', 'Satu ketukan')}<span class="dash"></span>SA–03<span class="dash"></span>
				{t('Resonance', 'Resonansi')}<span class="dash"></span>Banjarbaru<span class="dash"></span>
			</span>{/each}
	</div>
</div>
<footer>
	<a class="logo" href="#top"><Mark /></a><span class="micro">
		{t('One Tap', 'Satu ketukan')}<span class="dash"></span>SA–03
	</span>
	<a href="#top">{t('Back to top', 'Kembali ke atas')}<ArrowUp /></a>
</footer>
