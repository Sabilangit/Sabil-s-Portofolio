<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { ArrowLeft } from '@lucide/svelte';
	import { t } from '#lib/ui.svelte';

	const isNotFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{page.status} — Sabil Ahmad</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="error-page">
	<div class="wrap error-inner">
		<p class="error-code">
			<span class="error-dot" aria-hidden="true"></span>
			<span>Error {page.status}</span>
		</p>

		<h1 class="error-title">
			{#if isNotFound}
				{t('Page not found.', 'Halaman tidak ditemukan.')}
			{:else}
				{t('Unexpected error.', 'Terjadi kendala tak terduga.')}
			{/if}
		</h1>

		<p class="error-copy">
			{#if isNotFound}
				{t(
					'The URL you opened does not exist or has moved. Return to the portfolio homepage to view projects and contact details.',
					'Alamat yang kamu buka tidak tersedia atau sudah dipindahkan. Kembali ke beranda portofolio untuk melihat proyek dan informasi kontak.'
				)}
			{:else}
				{page.error?.message ||
					t(
						'An unexpected error occurred while loading this page.',
						'Terjadi kesalahan saat memuat halaman ini.'
					)}
			{/if}
		</p>

		<a class="pill-cta error-cta" href={resolve('/')}>
			<span class="pill-cta-orb" aria-hidden="true">
				<ArrowLeft size={16} />
			</span>
			<span class="pill-cta-label">{t('Back to portfolio', 'Kembali ke beranda')}</span>
		</a>
	</div>
</main>

<style>
	.error-page {
		min-height: 100svh;
		display: grid;
		place-items: center;
		background: var(--color-navy-band);
		background-image:
			linear-gradient(to right, rgba(220, 231, 255, 0.06) 1px, transparent 1px),
			linear-gradient(to bottom, rgba(220, 231, 255, 0.06) 1px, transparent 1px);
		background-size: 72px 72px;
		color: var(--color-text-on-dark);
		padding-block: 4rem;
	}

	.error-inner {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.25rem;
		max-width: 42rem;
	}

	.error-code {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		font: 500 0.75rem/1 var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-sky);
	}

	.error-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--color-sky);
	}

	.error-title {
		font: 500 clamp(2.5rem, 6vw, 4.5rem)/1 var(--font-display);
		letter-spacing: -0.035em;
		color: #F7F9FC;
	}

	.error-copy {
		max-width: 46ch;
		color: var(--color-text-on-dark-muted);
		font-size: 1rem;
		line-height: 1.65;
	}

	.error-cta :global(.pill-cta-label),
	.error-cta :global(.pill-cta-orb) {
		background: var(--color-sky);
		color: var(--color-sky-ink);
	}

	.error-cta:hover :global(.pill-cta-label),
	.error-cta:hover :global(.pill-cta-orb) {
		background: var(--color-sky-hover);
	}
</style>
