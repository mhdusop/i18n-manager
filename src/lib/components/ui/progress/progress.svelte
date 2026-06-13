<script lang="ts">
	import { cn } from '$lib/utils';
	let {
		class: className,
		value = 0,
		indicatorClass,
		...restProps
	}: { class?: string; value?: number; indicatorClass?: string; [key: string]: unknown } = $props();
</script>

<div
	class={cn('relative h-1.5 w-full overflow-hidden rounded-full bg-secondary', className)}
	{...restProps}
>
	<div
		class={cn('h-full rounded-full bg-primary transition-all duration-500', indicatorClass)}
		style="width: {Math.min(100, Math.max(0, value))}%"
	></div>
</div>
