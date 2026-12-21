/**
 * Decorative cursor state. The native cursor is never hidden: this only
 * drives a ring that trails it over interactive elements.
 */
export type CursorMode = 'default' | 'action' | 'drag';

export const cursor = $state<{ mode: CursorMode; visible: boolean }>({
	mode: 'default',
	visible: false
});

/** Which cursor mode an element under the pointer asks for. */
export function labelFor(target: Element): CursorMode {
	if (target.closest('[data-cursor="drag"]')) return 'drag';
	if (target.closest('a, button, summary, [role="button"]')) return 'action';
	return 'default';
}
