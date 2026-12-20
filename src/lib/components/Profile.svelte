<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { ArrowUp, ArrowUpRight, Check, Copy } from '@lucide/svelte';
	import { contact, projects, toolkit, processSteps } from '#lib/data';
	import type { Scene } from '#lib/showcase';
	import { ui, t } from '#lib/ui.svelte';
	import { useWitaClock } from '#lib/clock.svelte';
	import { uiAudio } from '#lib/audio';
	import WitaClock from './WitaClock.svelte';
	import Crosshair from './Crosshair.svelte';
	import DotButton from './DotButton.svelte';

	let {
		onOpenProject
	}: {
		onOpenProject: (scene: Scene) => void;
	} = $props();

	let activeStep = $state(0);
	let status = $state<'copied' | 'manual' | null>(null);
	let timer: ReturnType<typeof setTimeout> | undefined;
	let address: HTMLSpanElement;

	function findScene(name: string): Scene | null {
		return projects.find((p) => p.name === name)?.showcase.scene ?? null;
	}

	async function copyEmail() {
		uiAudio.play('click');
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
		timer = setTimeout(() => (status = null), 2400);
	}

	function scrollTop() {
		uiAudio.play('click');
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	onMount(useWitaClock);
	onDestroy(() => clearTimeout(timer));
</script>

<div class="dark-zone" id="dark-zone">
	<!-- PROCESS -->
	<section id="process" class="l-process" aria-labelledby="process-title">
		<div class="l-container">
			<div class="l-grid section-top">
				<div class="sec-title-col">
					<span class="mono-label sec-eyebrow">
						<i class="eyebrow-dot"></i> {t('Process', 'Proses')}
					</span>
					<h2 id="process-title" class="sec-display">
						{t('From problem to shipped app.', 'Dari masalah ke aplikasi nyata.')}
					</h2>
				</div>
				<div class="sec-side-col">
					<p>
						{t(
							'Every project starts from one concrete friction point — then narrows down to interfaces that stay calm and dependable.',
							'Setiap proyek dimulai dari satu kendala nyata — lalu disederhanakan menjadi antarmuka yang tenang dan andal.'
						)}
					</p>
				</div>
			</div>

			<div class="process-list" role="list">
				{#each processSteps as step, i (step.en[0])}
					{@const scene = findScene(step.project)}
					<div
						class="process-row"
						class:is-active={activeStep === i}
						role="listitem"
						onpointerenter={() => {
							activeStep = i;
							uiAudio.play('hover');
						}}
					>
						<span class="process-num">0{i + 1}</span>
						<h3 class="process-name">{step[ui.lang][0]}</h3>
						<p class="process-desc">{step[ui.lang][1]}</p>
						{#if scene}
							<button
								type="button"
								class="process-link"
								onclick={() => onOpenProject(scene)}
							>
								{step.project} <ArrowUpRight size={15} />
							</button>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- TOOLKIT -->
	<section id="toolkit" class="l-toolkit" aria-labelledby="toolkit-title">
		<div class="l-container">
			<div class="l-grid section-top">
				<div class="sec-title-col">
					<span class="mono-label sec-eyebrow">
						<i class="eyebrow-dot"></i> Toolkit
					</span>
					<h2 id="toolkit-title" class="sec-display">
						{t('Tools I ship with.', 'Alat yang saya pakai.')}
					</h2>
				</div>
				<div class="sec-side-col">
					<p>
						{t(
							'18 technologies grouped by discipline — each tied directly to shipped apps or this portfolio.',
							'18 teknologi yang dikelompokkan berdasarkan bidang — semuanya dipakai langsung di proyek nyata.'
						)}
					</p>
				</div>
			</div>

			<div class="tk-groups">
				{#each toolkit as group, i (group.label.en)}
					<div class="tk-row">
						<div class="tk-meta">
							<span class="mono-label tk-idx">0{i + 1}</span>
							<div>
								<h3>{group.label[ui.lang]}</h3>
								<p>{group.note[ui.lang]}</p>
							</div>
						</div>
						<div class="tk-icons">
							{#each group.items as tool (tool.name)}
								<span class="tk-chip">
									<img
										src={asset(tool.icon)}
										alt=""
										width="20"
										height="20"
										loading="lazy"
										class:is-invert={tool.invertDark}
										class:is-bright={tool.brightenDark}
									/>
									<span>{tool.name}</span>
								</span>
							{/each}
						</div>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- ABOUT -->
	<section id="about" class="l-about" aria-labelledby="about-title">
		<div class="l-container">
			<div class="l-grid about-grid">
				<div class="about-left">
					<span class="mono-label sec-eyebrow">
						<i class="eyebrow-dot"></i> {t('About', 'Tentang')}
					</span>
					<h2 id="about-title" class="about-heading">
						{t('Sabil Ahmad', 'Sabil Ahmad')}
					</h2>
					<p class="mono-label about-loc">
						Banjarbaru, ID &nbsp;·&nbsp; <WitaClock fallback="WITA (UTC+8)" />
					</p>
				</div>
				<div class="about-right">
					<p class="about-lead">
						{t(
							'Information Technology student at UIN Antasari building web applications and offline-first Android software that stay dependable even when connectivity drops.',
							'Mahasiswa Teknologi Informasi di UIN Antasari yang membangun aplikasi web dan Android offline-first agar tetap andal bahkan saat koneksi internet terputus.'
						)}
					</p>
					<div class="about-stats">
						<div>
							<strong>02</strong>
							<span class="mono-label">{t('Shipped Android client apps', 'Aplikasi Android selesai ke klien')}</span>
						</div>
						<div>
							<strong>01</strong>
							<span class="mono-label">{t('Live full-stack web app', 'Aplikasi web full-stack aktif')}</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- CLOSING CTA (Lusion Astronaut Finale equivalent) -->
	<section id="contact" class="l-cta" aria-labelledby="cta-title">
		<div class="l-container cta-frame">
			<div class="cta-hud">
				<Crosshair />
				<Crosshair />
				<Crosshair />
			</div>

			<div class="cta-center">
				<span class="mono-label cta-eyebrow">
					{t('Is your next idea ready to ship?', 'Punya ide yang siap diwujudkan?')}
				</span>
				<h2 id="cta-title" class="cta-display">
					<a href={'mailto:' + contact.email}>
						{t("Let's work together!", 'Mari kerja sama!')}
					</a>
				</h2>
				<p class="cta-sub">
					{t(
						'Open to freelance web & Android projects, internships, and technical collaborations.',
						'Terbuka untuk proyek web & Android, magang, serta kolaborasi teknis.'
					)}
				</p>
				<div class="cta-actions">
					<DotButton href={'mailto:' + contact.email} variant="cobalt" size="lg">
						{t('Send an email', 'Kirim email')}
					</DotButton>
					<DotButton onclick={copyEmail} variant="ghost" size="lg">
						{status === 'copied' ? t('Email copied', 'Email disalin') : t('Copy email', 'Salin email')}
					</DotButton>
				</div>
			</div>

			<div class="cta-hud">
				<Crosshair />
				<span class="mono-label">{t('Scroll down for contacts', 'Scroll untuk kontak')}</span>
				<Crosshair />
			</div>
		</div>
	</section>
</div>

<!-- DUAL-LAYER FOOTER (Lusion White Upper Panel + Dark #131416 Dock) -->
<footer class="l-footer">
	<div class="footer-surface">
		<div class="l-container footer-grid l-grid">
			<div class="footer-col-left">
				<div class="footer-brand">SABIL AHMAD</div>
				<p class="footer-addr">
					Banjarbaru, Kalimantan Selatan<br />
					Indonesia · <WitaClock fallback="WITA (UTC+8)" />
				</p>
				<div class="footer-links">
					<a href={contact.github} target="_blank" rel="noopener noreferrer">
						GitHub <ArrowUpRight size={15} />
					</a>
					<a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
						LinkedIn <ArrowUpRight size={15} />
					</a>
				</div>
			</div>

			<div class="footer-col-right">
				<span class="mono-label footer-muted">{t('Direct inbox', 'Kontak langsung')}</span>
				<div class="footer-copy-box">
					<a href={'mailto:' + contact.email} class="footer-email">
						<span bind:this={address}>{contact.email}</span>
					</a>
					<button
						type="button"
						class="footer-copy-btn"
						onclick={copyEmail}
						aria-label={t('Copy email', 'Salin email')}
					>
						{#if status === 'copied'}<Check size={18} />{:else}<Copy size={18} />{/if}
					</button>
				</div>
				<span class="footer-status" role="status">
					{status === 'copied'
						? t('Email address copied to clipboard.', 'Alamat email berhasil disalin.')
						: status === 'manual'
							? t('Please copy the highlighted email manually.', 'Silakan salin email yang disorot.')
							: t('Replies typically within 24 hours.', 'Biasanya dibalas dalam 24 jam.')}
				</span>
			</div>
		</div>

		<div class="l-container footer-util">
			<span>© 2026 Sabil Ahmad</span>
			<span class="mono-label">{t('Built with SvelteKit 5 · Three.js · GSAP', 'Dibangun dengan SvelteKit 5 · Three.js · GSAP')}</span>
			<button
				type="button"
				class="footer-top-btn"
				onclick={scrollTop}
				aria-label={t('Back to top', 'Kembali ke atas')}
			>
				<ArrowUp size={18} strokeWidth={2.2} />
			</button>
		</div>
	</div>

	<button type="button" class="dock-footer" onclick={scrollTop}>
		<div class="l-container dock-inner">
			<div>
				<span class="mono-label dock-sub">{t('End of portfolio', 'Akhir portofolio')}</span>
				<span class="dock-title">{t('BACK TO TOP', 'KE ATAS')}</span>
			</div>
			<span class="dock-arrow" aria-hidden="true"><ArrowUp size={26} strokeWidth={1.8} /></span>
		</div>
	</button>
</footer>

<style>
	.dark-zone {
		position: relative;
		z-index: 2;
		color: var(--l-ink);
		background: transparent;
		transition: color 0.55s cubic-bezier(0.22, 1, 0.36, 1);
	}
	:global(html.is-black-bg) .dark-zone {
		color: var(--l-dark-ink);
	}

	.l-process,
	.l-toolkit,
	.l-about {
		padding-block: clamp(72px, 9vw, 136px);
	}

	.section-top {
		row-gap: 24px;
		align-items: end;
		margin-bottom: clamp(44px, 5.5vw, 80px);
	}
	.sec-title-col {
		grid-column: 1 / span 7;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.sec-side-col {
		grid-column: 8 / span 5;
		color: var(--l-dark-muted);
		font-size: clamp(16px, 1.2vw, 20px);
		line-height: 1.5;
	}
	.sec-eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		color: #8698ff;
	}
	.eyebrow-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--l-blue);
		display: inline-block;
	}
	.sec-display {
		font-family: var(--font-display);
		font-size: clamp(38px, 5.2vw, 84px);
		font-weight: 450;
		line-height: 0.98;
		letter-spacing: -0.035em;
	}

	/* Process Rows */
	.process-list {
		border-top: 1px solid var(--l-dark-line);
	}
	.process-row {
		position: relative;
		display: grid;
		grid-template-columns: 70px minmax(160px, 240px) 1fr auto;
		align-items: center;
		gap: clamp(14px, 2vw, 28px);
		padding: clamp(22px, 2.8vw, 36px) 12px;
		border-bottom: 1px solid var(--l-dark-line);
		transition: background-color 0.3s ease, border-color 0.3s ease;
	}
	.process-row::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		width: 3px;
		background: var(--l-blue);
		transform: scaleY(0);
		transform-origin: top;
		transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.process-row.is-active {
		background: rgba(26, 47, 251, 0.08);
	}
	.process-row.is-active::before {
		transform: scaleY(1);
	}
	.process-num {
		font-family: var(--font-mono);
		font-size: 13px;
		color: #8698ff;
		font-weight: 600;
	}
	.process-name {
		font-family: var(--font-display);
		font-size: clamp(22px, 2.1vw, 32px);
		font-weight: 480;
		letter-spacing: -0.025em;
	}
	.process-desc {
		color: var(--l-dark-muted);
		font-size: clamp(15px, 1.05vw, 17px);
		line-height: 1.5;
	}
	.process-link {
		padding: 10px 16px;
		border-radius: 9999px;
		border: 1px solid var(--l-dark-line);
		font-family: var(--font-mono);
		font-size: 11.5px;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		white-space: nowrap;
		transition: background-color 0.25s ease, border-color 0.25s ease;
	}
	.process-link:hover {
		background: var(--l-blue);
		border-color: var(--l-blue);
		color: #ffffff;
	}

	/* Toolkit Rows */
	.tk-groups {
		border-top: 1px solid var(--l-dark-line);
	}
	.tk-row {
		display: grid;
		grid-template-columns: minmax(220px, 38%) 1fr;
		gap: clamp(20px, 3vw, 48px);
		align-items: center;
		padding: clamp(24px, 3vw, 38px) 0;
		border-bottom: 1px solid var(--l-dark-line);
	}
	.tk-meta {
		display: flex;
		align-items: flex-start;
		gap: 18px;
	}
	.tk-idx {
		color: #8698ff;
		padding-top: 6px;
	}
	.tk-meta h3 {
		font-size: clamp(22px, 2vw, 30px);
		font-weight: 480;
		margin-bottom: 4px;
	}
	.tk-meta p {
		color: var(--l-dark-muted);
		font-size: 14.5px;
		max-width: 34ch;
	}
	.tk-icons {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.tk-chip {
		display: inline-flex;
		align-items: center;
		gap: 9px;
		padding: 10px 15px;
		border-radius: 9999px;
		background: rgba(255, 255, 255, 0.05);
		border: 1px solid var(--l-dark-line);
		font-size: 13.5px;
		color: #f0f1fa;
		transition: border-color 0.22s ease, background-color 0.22s ease, transform 0.22s var(--ease-out);
	}
	.tk-chip:hover {
		border-color: var(--l-blue);
		background: rgba(26, 47, 251, 0.16);
		transform: translateY(-2px);
	}
	.tk-chip img {
		width: 19px;
		height: 19px;
		object-fit: contain;
	}
	.tk-chip img.is-invert {
		filter: invert(1);
	}
	.tk-chip img.is-bright {
		filter: brightness(1.45);
	}

	/* About */
	.about-grid {
		row-gap: 32px;
		padding-top: clamp(32px, 4vw, 60px);
		border-top: 1px solid var(--l-dark-line);
	}
	.about-left {
		grid-column: 1 / span 5;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.about-heading {
		font-size: clamp(36px, 4.4vw, 68px);
		font-weight: 450;
		letter-spacing: -0.03em;
	}
	.about-loc {
		color: var(--l-dark-muted);
	}
	.about-right {
		grid-column: 6 / span 7;
		display: flex;
		flex-direction: column;
		gap: 36px;
	}
	.about-lead {
		font-size: clamp(20px, 2vw, 32px);
		line-height: 1.38;
		letter-spacing: -0.02em;
		color: var(--l-dark-ink);
	}
	.about-stats {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px;
		padding-top: 24px;
		border-top: 1px solid var(--l-dark-line);
	}
	.about-stats strong {
		display: block;
		font-family: var(--font-display);
		font-size: clamp(44px, 5vw, 76px);
		font-weight: 400;
		line-height: 1;
		color: #8698ff;
		margin-bottom: 10px;
	}
	.about-stats span {
		color: var(--l-dark-muted);
	}

	/* Closing CTA */
	.l-cta {
		padding-block: clamp(80px, 11vw, 170px);
	}
	.cta-frame {
		display: flex;
		flex-direction: column;
		gap: clamp(44px, 7vw, 96px);
	}
	.cta-hud {
		display: flex;
		align-items: center;
		justify-content: space-between;
		color: rgba(240, 241, 250, 0.7);
	}
	.cta-center {
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 22px;
	}
	.cta-eyebrow {
		color: #8698ff;
	}
	.cta-display {
		font-family: var(--font-display);
		font-size: clamp(46px, 8.2vw, 144px);
		font-weight: 450;
		line-height: 0.92;
		letter-spacing: -0.04em;
	}
	.cta-display a {
		transition: color 0.3s ease;
	}
	.cta-display a:hover {
		color: #7c92ff;
	}
	.cta-sub {
		max-width: 48ch;
		color: var(--l-dark-muted);
		font-size: clamp(16px, 1.25vw, 20px);
	}
	.cta-actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
		margin-top: 8px;
	}

	/* Dual-Layer Lusion Footer */
	.l-footer {
		position: relative;
		z-index: 3;
		background: var(--l-dock);
		color: #f0f1fa;
	}
	.footer-surface {
		background: #ffffff;
		color: #111218;
		border-radius: 0 0 28px 28px;
		padding-block: clamp(48px, 6vw, 88px) clamp(24px, 3vw, 38px);
	}
	.footer-grid {
		row-gap: 36px;
		align-items: start;
	}
	.footer-col-left {
		grid-column: 1 / span 6;
		display: flex;
		flex-direction: column;
		gap: 18px;
	}
	.footer-brand {
		font-family: var(--font-display);
		font-size: clamp(22px, 2vw, 30px);
		font-weight: 600;
		letter-spacing: -0.02em;
	}
	.footer-addr {
		color: var(--l-muted);
		font-size: 15px;
		line-height: 1.55;
	}
	.footer-links {
		display: flex;
		gap: 20px;
		font-weight: 550;
		font-size: 15px;
	}
	.footer-links a:hover {
		color: var(--l-blue);
	}

	.footer-col-right {
		grid-column: 7 / span 6;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.footer-muted {
		color: var(--l-muted);
	}
	.footer-copy-box {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 10px 10px 10px 22px;
		border-radius: 18px;
		background: var(--l-bg);
	}
	.footer-email {
		font-family: var(--font-display);
		font-size: clamp(16px, 1.55vw, 24px);
		font-weight: 500;
		letter-spacing: -0.02em;
		word-break: break-all;
		justify-content: flex-start;
	}
	.footer-email:hover {
		color: var(--l-blue);
	}
	.footer-copy-btn {
		width: 48px;
		height: 48px;
		border-radius: 12px;
		background: #111218;
		color: #ffffff;
		flex-shrink: 0;
		transition: background-color 0.25s ease, transform 0.2s ease;
	}
	.footer-copy-btn:hover {
		background: var(--l-blue);
		transform: scale(1.04);
	}
	.footer-status {
		font-size: 13px;
		color: var(--l-muted);
	}

	.footer-util {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		flex-wrap: wrap;
		margin-top: clamp(36px, 5vw, 68px);
		padding-top: 22px;
		border-top: 1px solid var(--l-line);
		font-size: 13.5px;
		color: var(--l-muted);
	}
	.footer-top-btn {
		width: 44px;
		height: 44px;
		border-radius: 9999px;
		background: #111218;
		color: #ffffff;
		transition: background-color 0.25s ease, transform 0.25s var(--ease-out);
	}
	.footer-top-btn:hover {
		background: var(--l-blue);
		transform: translateY(-3px);
	}

	/* Dark Dock Bar */
	.dock-footer {
		width: 100%;
		padding-block: clamp(32px, 4.5vw, 64px);
		background: var(--l-dock);
		color: #f0f1fa;
		text-align: left;
		transition: background-color 0.35s ease;
	}
	.dock-footer:hover {
		background: var(--l-blue);
	}
	.dock-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20px;
	}
	.dock-sub {
		display: block;
		opacity: 0.68;
		margin-bottom: 4px;
	}
	.dock-title {
		font-family: var(--font-display);
		font-size: clamp(28px, 4.5vw, 68px);
		font-weight: 450;
		line-height: 0.96;
		letter-spacing: -0.03em;
	}
	.dock-arrow {
		width: 56px;
		height: 56px;
		border-radius: 9999px;
		border: 1px solid rgba(255, 255, 255, 0.24);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.dock-footer:hover .dock-arrow {
		transform: translateY(-4px);
	}

	@media (max-width: 812px) {
		.sec-title-col,
		.sec-side-col,
		.about-left,
		.about-right,
		.footer-col-left,
		.footer-col-right {
			grid-column: 1 / span 6;
		}
		.process-row {
			grid-template-columns: 44px 1fr;
			gap: 10px 14px;
		}
		.process-desc,
		.process-link {
			grid-column: 2 / -1;
			justify-self: start;
		}
		.tk-row {
			grid-template-columns: 1fr;
		}
		.about-stats {
			grid-template-columns: 1fr;
		}
	}
</style>
