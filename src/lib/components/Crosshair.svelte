<script lang="ts">
	let { class: className = '' }: { class?: string } = $props();
</script>

<span class={`crosshair ${className}`} aria-hidden="true"></span>

<style>
	.crosshair {
		position: relative;
		display: inline-block;
		width: 14px;
		height: 14px;
		flex-shrink: 0;
		opacity: 0.55;
		pointer-events: none;
	}
	.crosshair::before,
	.crosshair::after {
		content: '';
		position: absolute;
		background: currentColor;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
	}
	.crosshair::before {
		width: 100%;
		height: 1.5px;
	}
	.crosshair::after {
		width: 1.5px;
		height: 100%;
	}
</style>
