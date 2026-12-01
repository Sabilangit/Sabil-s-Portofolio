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
	<meta name="description" content="Sabil Ahmad, Information Technology student at UIN Antasari Banjarmasin, building practical web and mobile applications." />
	<meta property="og:title" content="Sabil Ahmad — Software &amp; Web Developer" />
	<meta property="og:description" content="Software, web, and mobile developer from Banjarmasin, Indonesia." />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://sabilangit.github.io" />
	<meta name="twitter:card" content="summary" />
</svelte:head>

{@render children()}
