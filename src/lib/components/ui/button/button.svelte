<script lang="ts" module>
	import type { WithElementRef } from 'bits-ui';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import type { VariantProps } from 'tailwind-variants';
	import { buttonVariants } from './index.js';

	export type ButtonProps = WithElementRef<HTMLButtonAttributes> &
		VariantProps<typeof buttonVariants> & {
			href?: string;
		};
</script>

<script lang="ts">
	import { cn } from '$lib/utils';

	let {
		class: className,
		variant = 'default',
		size = 'default',
		href,
		ref = $bindable(null),
		children,
		...restProps
	}: ButtonProps = $props();
</script>

{#if href}
	<a {href} class={cn(buttonVariants({ variant, size }), className)} bind:this={ref} {...restProps}>
		{@render children?.()}
	</a>
{:else}
	<button class={cn(buttonVariants({ variant, size }), className)} bind:this={ref} {...restProps}>
		{@render children?.()}
	</button>
{/if}
