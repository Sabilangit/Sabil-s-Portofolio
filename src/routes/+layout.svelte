<script lang="ts">
	import { onMount } from 'svelte';
	import type { LayoutProps } from './$types';
	import { asset } from '$app/paths';
	import { initUi } from '#lib/ui.svelte';
	import '../styles/tokens.css';
	import '../styles/global.css';
	import '../styles/typography.css';

	let { children }: LayoutProps = $props();

	onMount(() => {
		initUi();
	});
</script>

<svelte:head>
	<title>Sabil Ahmad — Software &amp; Web Developer</title>
	<link rel="icon" href={asset('favicon.svg')} type="image/svg+xml" />
	<link rel="canonical" href="https://sabilangit.github.io/Sabil-s-Portofolio/" />
	<meta name="description" content="Sabil Ahmad, Information Technology student at UIN Antasari, building practical web and mobile applications." />
	<meta property="og:title" content="Sabil Ahmad — Software &amp; Web Developer" />
	<meta property="og:description" content="Software, web, and mobile developer from Banjarbaru, Indonesia." />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://sabilangit.github.io/Sabil-s-Portofolio/" />
	<meta property="og:image" content="https://sabilangit.github.io/Sabil-s-Portofolio/og-image.jpg" />
	<meta property="og:image:type" content="image/jpeg" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Sabil Ahmad — Software made for real life." />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Sabil Ahmad — Software &amp; Web Developer" />
	<meta name="twitter:description" content="Software, web, and mobile developer from Banjarbaru, Indonesia." />
	<meta name="twitter:image" content="https://sabilangit.github.io/Sabil-s-Portofolio/og-image.jpg" />
</svelte:head>

{@render children()}
