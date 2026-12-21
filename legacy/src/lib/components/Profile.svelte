<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { asset } from '$app/paths';
	import { AudioLines, ChartNoAxesColumn, ArrowUp, ArrowUpRight, Plus, Copy } from '@lucide/svelte';
	import { ui, t } from '#lib/ui.svelte';
	import { toolkit, contact } from '#lib/data';
	import WitaClock from './WitaClock.svelte';
	import Mark from './Mark.svelte';
	import { useWitaClock } from '#lib/clock.svelte';
	import { bills, needs } from '#lib/showcase';
	import { arcs, team, waves, spokeColor, type Choices } from '#lib/signature';
	let { process, choices, copied }: { process: () => void; choices: Choices; copied: () => void } =
		$props();
	const card = $derived(needs[choices.card]);
	const member = $derived(team[choices.person]);

	let timer: ReturnType<typeof setTimeout>;
	let address: HTMLAnchorElement;
	let message = $state('');
	async function copy() {
		try {
			await navigator.clipboard.writeText(contact.email);
			message = t('Email copied', 'Email disalin');
			copied();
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
		<svg
			class="trace"
			viewBox="0 0 520 225"
			aria-hidden="true"
			fill="none"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path
				pathLength="1"
				stroke-width="11"
				d="M-20 118C21 124 136 86 165 52C199 11 121 13 69 52C12 95 187 91 157 149C132 196 34 193 39 165C43 139 163 147 193 116C211 97 227 96 228 109C209 79 164 157 197 154C215 152 226 125 234 107C225 129 218 161 249 144C283 125 326 28 305 32C283 36 255 126 256 150C281 89 319 94 297 130C274 168 264 133 296 134C317 135 337 114 342 102C323 139 327 169 365 137C398 109 448 12 412 38C387 57 357 145 387 149C417 154 459 115 499 100M351 76L353 73"
			/>
			<path pathLength="1" stroke-width="7" stroke="#ff6828" d="M136 202 Q323 169 508 175" />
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
						<svg class="connector" viewBox="0 0 40 42" fill="none" aria-hidden="true">
							<path
								d="M4 1V13Q4 28 19 28H36M28 20L36 28L28 36"
								stroke="currentColor"
								stroke-width="2.5"
								stroke-linecap="round"
								stroke-linejoin="round"
								pathLength="1"
							/>
						</svg>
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
		<div class="ring">
			<svg class="poster imprint" viewBox="0 0 360 360" aria-hidden="true">
				{#each arcs as _, i}
					{@const length = 42 + waves[choices.bill][i] * 42}
					<rect
						x="176"
						y={180 - 101 - length}
						width="8"
						height={length}
						rx="3"
						fill={'#' + spokeColor(i, choices.card, choices.person)}
						transform={'rotate(' + i * 6 + ' 180 180)'}
					/>
				{/each}
			</svg>
			<strong class="ring-name" aria-hidden="true">Sabil.</strong>
		</div>
		<div class="ring-key" aria-label={t('Your pattern', 'Pola pilihanmu')} role="group">
			<span><AudioLines />Rp{bills[choices.bill].amount.toLocaleString('id-ID')}</span>
			{#if card}<span><card.icon />{card[ui.lang]}</span>{/if}
			<span><ChartNoAxesColumn />{member.name}</span>
		</div>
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
