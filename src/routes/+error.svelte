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

		<a class="solid" href={resolve('/')}>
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
	}
	.error-inner {
		max-width: 44rem;
		display: grid;
		gap: 1.5rem;
		justify-items: start;
	}
	.error-title {
		font-size: clamp(48px, 7vw, 90px);
		margin: 0;
	}
	.error-copy {
		color: var(--soft);
	}
</style>
