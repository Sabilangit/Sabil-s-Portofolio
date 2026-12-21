<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { t, ui } from '#lib/ui.svelte';
	import { uiAudio } from '#lib/audio';
	import { createStage, type Stage } from '#lib/stage';
	import Header from '#lib/components/Header.svelte';
	import ProjectRail from '#lib/components/ProjectRail.svelte';
	import Profile from '#lib/components/Profile.svelte';
	import Details from '#lib/components/Details.svelte';

	const choices = $state({ bill: 0, card: -1, person: 0 });
	let rail: ProjectRail;
	let details: Details;
	let stage = $state.raw<Stage>();
	$effect(() => stage?.language(ui.lang));

	// Overlay state is mirrored in the URL hash so back/dismiss/deep links agree.
	// (history.state alone is unsafe: SvelteKit rewrites it with its own metadata.)
	let openCase = $state<number | null>(null);

	function caseFromHash(): number | null {
		const hash = location.hash;
		if (/^#case-\d$/.test(hash)) return Number(hash.slice(-1));
		if (hash === '#process') return -1;
		return null;
	}

	function show(index = -1, from?: HTMLElement) {
		rail.stop();
		const hash = index < 0 ? '#process' : '#case-' + index;
		if (location.hash !== hash) history.pushState({ caseStudy: index }, '', hash);
		openCase = index;
		void details.show(index, from);
	}
	function closeCase() {
		if (openCase === null) return;
		details.dismiss();
		openCase = null;
		history.back();
	}
	function syncCase() {
		const wanted = caseFromHash();
		if (wanted !== null) {
			openCase = wanted;
			void details.show(wanted);
		} else {
			openCase = null;
			details.dismiss();
		}
	}
	function initialCase() {
		const deep = caseFromHash();
		return deep === null ? undefined : deep;
	}
	function follow(event: MouseEvent) {
		if (event.button !== 0 || event.altKey || event.shiftKey || event.ctrlKey || event.metaKey) return;
		const target = (event.target as Element)?.closest('a,button,summary');
		if (!target) return;
		if (!target.closest('.sound,.bank'))
			uiAudio.play(target.matches('.caselink,#process') ? 'open' : 'click');
		if (!(target instanceof HTMLAnchorElement) || !target.getAttribute('href')?.startsWith('#'))
			return;
		event.preventDefault();
		const hash = target.hash;
		details.dismiss();
		if (location.hash !== hash) void goto(hash, { shallow: true });
		stage?.navigate(hash, true);
	}
	function restore() {
		const wanted = caseFromHash();
		if (wanted !== null) {
			syncCase();
			return;
		}
		if (openCase !== null) {
			openCase = null;
			details.dismiss();
		}
		stage?.navigate(location.hash, false);
	}
	onMount(() => {
		const controller = createStage(() => rail.stop(), choices);
		stage = controller;
		const deep = initialCase();
		if (deep !== undefined) {
			openCase = deep;
			history.replaceState({ caseStudy: deep }, '', location.hash);
			void details.show(deep);
		} else if (location.hash) void tick().then(() => stage?.navigate(location.hash, false));
		const closed = () => {
			if (openCase !== null) closeCase();
		};
		document.addEventListener('close', closed, true);
		document.addEventListener('click', follow, true);
		return () => {
			document.removeEventListener('close', closed, true);
			document.removeEventListener('click', follow, true);
			controller.destroy();
			stage = undefined;
		};
	});
</script>

<svelte:window onpopstate={restore} onhashchange={restore} />
<a class="skip" href="#main">{t('Skip to content', 'Lewati ke konten utama')}</a>
<Header />
<main id="main" tabindex="-1">
	<ProjectRail {stage} bind:this={rail} showCase={show} />
	<Profile {choices} copied={() => stage?.copied()} process={() => show()} />
</main>
<Details bind:this={details} />
