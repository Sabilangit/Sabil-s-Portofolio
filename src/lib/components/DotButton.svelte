<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ArrowRight } from '@lucide/svelte';
	import { uiAudio } from '#lib/audio';

	let {
		href,
		onclick,
		target,
		rel,
		variant = 'light',
		size = 'md',
		ariaLabel,
		class: className = '',
		children
	}: {
		href?: string;
		onclick?: (event: MouseEvent) => void;
		target?: string;
		rel?: string;
		variant?: 'light' | 'dark' | 'cobalt' | 'ghost';
		size?: 'sm' | 'md' | 'lg';
		ariaLabel?: string;
		class?: string;
		children: Snippet;
	} = $props();

	function handleEnter() {
		uiAudio.play('hover');
	}
	function handleClick(event: MouseEvent) {
		uiAudio.play('click');
		onclick?.(event);
	}
</script>

{#if href}
	<a
		{href}
		{target}
		{rel}
		aria-label={ariaLabel}
		class={`dot-pill dot-${variant} dot-${size} ${className}`}
		onpointerenter={handleEnter}
		onclick={handleClick}
	>
		<span class="dot-pill-flood" aria-hidden="true"></span>
		<span class="dot-pill-dot" aria-hidden="true"></span>
		<span class="dot-pill-label">{@render children()}</span>
		<span class="dot-pill-arrow" aria-hidden="true"><ArrowRight size={15} strokeWidth={2.2} /></span>
	</a>
{:else}
	<button
		type="button"
		aria-label={ariaLabel}
		class={`dot-pill dot-${variant} dot-${size} ${className}`}
		onpointerenter={handleEnter}
		onclick={handleClick}
	>
		<span class="dot-pill-flood" aria-hidden="true"></span>
		<span class="dot-pill-dot" aria-hidden="true"></span>
		<span class="dot-pill-label">{@render children()}</span>
		<span class="dot-pill-arrow" aria-hidden="true"><ArrowRight size={15} strokeWidth={2.2} /></span>
	</button>
{/if}

<style>
	.dot-pill {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.65em;
		overflow: hidden;
		border-radius: 9999px;
		font-family: var(--font-display);
		font-weight: 550;
		text-transform: uppercase;
		letter-spacing: 0.03em;
		line-height: 1;
		white-space: nowrap;
		border: 1px solid transparent;
		transition:
			color 0.36s var(--ease-out),
			border-color 0.36s var(--ease-out),
			transform 0.22s var(--ease-out);
		isolation: isolate;
	}
	.dot-sm {
		height: 44px;
		padding: 0 18px 0 16px;
		font-size: 12px;
	}
	.dot-md {
		height: 50px;
		padding: 0 24px 0 20px;
		font-size: 13px;
	}
	.dot-lg {
		height: 60px;
		padding: 0 30px 0 24px;
		font-size: 14px;
	}

	.dot-light {
		background: var(--l-surface);
		color: var(--l-ink);
		border-color: rgba(17, 18, 24, 0.08);
	}
	.dot-dark {
		background: var(--l-slate-pill);
		color: #f0f1fa;
	}
	.dot-cobalt {
		background: var(--l-blue);
		color: #ffffff;
	}
	.dot-ghost {
		background: rgba(255, 255, 255, 0.1);
		color: #f0f1fa;
		border-color: rgba(255, 255, 255, 0.22);
		backdrop-filter: blur(8px);
	}

	.dot-pill-flood {
		position: absolute;
		left: 20px;
		top: 50%;
		width: 8px;
		height: 8px;
		border-radius: 9999px;
		background: var(--l-blue);
		transform: translate(-50%, -50%) scale(0);
		transform-origin: center;
		transition: transform 0.52s cubic-bezier(0.22, 1, 0.36, 1);
		z-index: 0;
		pointer-events: none;
	}
	.dot-cobalt .dot-pill-flood {
		background: var(--l-dark);
	}
	.dot-pill-dot {
		position: relative;
		z-index: 1;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: currentColor;
		flex-shrink: 0;
		transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease;
	}
	.dot-pill-label {
		position: relative;
		z-index: 1;
		display: inline-flex;
		align-items: center;
		gap: 0.4em;
		transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.dot-pill-arrow {
		position: absolute;
		right: 18px;
		top: 50%;
		z-index: 1;
		display: inline-flex;
		transform: translate(-8px, -50%);
		opacity: 0;
		transition:
			transform 0.38s cubic-bezier(0.22, 1, 0.36, 1),
			opacity 0.28s ease;
	}

	@media (hover: hover) and (pointer: fine) {
		.dot-pill:hover {
			color: #ffffff;
			border-color: transparent;
		}
		.dot-pill:hover .dot-pill-flood {
			transform: translate(-50%, -50%) scale(68);
		}
		.dot-pill:hover .dot-pill-dot {
			transform: scale(0);
			opacity: 0;
		}
		.dot-pill:hover .dot-pill-label {
			transform: translateX(-10px);
		}
		.dot-pill:hover .dot-pill-arrow {
			opacity: 1;
			transform: translate(0, -50%);
		}
	}
	.dot-pill:active {
		transform: scale(0.975);
	}

	@media (prefers-reduced-motion: reduce) {
		.dot-pill,
		.dot-pill-flood,
		.dot-pill-dot,
		.dot-pill-label,
		.dot-pill-arrow {
			transition: none;
		}
	}
</style>
