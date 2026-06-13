<script lang="ts">
	import { Dialog as DialogPrimitive } from 'bits-ui';
	import { cn } from '$lib/utils';
	let { class: className, children, ...restProps }: { class?: string; children?: import('svelte').Snippet; [key: string]: unknown } = $props();
</script>
<DialogPrimitive.Title class={cn('text-base font-semibold leading-none tracking-tight', className)} {...restProps}>
	{@render children?.()}
</DialogPrimitive.Title>
