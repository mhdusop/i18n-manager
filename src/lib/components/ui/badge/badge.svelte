<script lang="ts">
	import { cn } from '$lib/utils';
	import { badgeVariants, type BadgeVariant } from './index.js';

	let {
		class: className,
		variant = 'default',
		children,
		...restProps
	}: { class?: string; variant?: BadgeVariant; children?: import('svelte').Snippet; [key: string]: unknown } = $props();
</script>

<div class={cn(badgeVariants({ variant }), className)} {...restProps}>
	{@render children?.()}
</div>
