<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { translations } from '$lib/stores/translations.svelte';
	import { cn } from '$lib/utils';
	import { Badge } from '$lib/components/ui/badge';
	import { Separator } from '$lib/components/ui/separator';
	import { Progress } from '$lib/components/ui/progress';
	import { LayoutDashboard, FileText, AlertCircle, Languages } from 'lucide-svelte';

	let { onNavigate }: { onNavigate?: () => void } = $props();

	const navItems = [
		{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
		{ href: '/editor',    label: 'Key Editor',  icon: FileText },
		{ href: '/missing',   label: 'Missing Keys', icon: AlertCircle }
	] as const;

	const currentPath = $derived(page.url.pathname);

	function navigate(href: string) {
		goto(href);
		onNavigate?.();
	}
</script>

<aside class="flex h-full w-60 shrink-0 flex-col border-r border-border bg-card">
	<!-- Logo -->
	<div class="flex items-center gap-2.5 px-4 py-4">
		<div class="flex size-7 items-center justify-center rounded-lg bg-brand/15">
			<Languages class="size-4 text-brand" />
		</div>
		<p class="text-sm font-semibold text-foreground">i18n Manager</p>
	</div>

	<Separator />

	<!-- Nav -->
	<nav class="flex flex-col gap-0.5 p-2 pt-3">
		<p class="mb-1 px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground/60">Navigation</p>
		{#each navItems as item}
			{@const Icon = item.icon}
			{@const isActive = currentPath === item.href}
			<button
				onclick={() => navigate(item.href)}
				class={cn(
					'group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-all',
					isActive
						? 'bg-brand/10 font-medium text-brand'
						: 'text-muted-foreground hover:bg-accent hover:text-foreground'
				)}
			>
				<Icon class={cn('size-4 shrink-0', isActive ? 'text-brand' : 'text-muted-foreground group-hover:text-foreground')} />
				<span class="flex-1 text-left">{item.label}</span>
				{#if item.href === '/missing' && translations.stats.missingKeys > 0}
					<Badge variant="warning" class="h-5 min-w-5 justify-center px-1.5 text-xs">
						{translations.stats.missingKeys}
					</Badge>
				{/if}
			</button>
		{/each}
	</nav>

	<div class="flex-1"></div>
	<Separator />

	<!-- Coverage mini-panel -->
	{#if translations.isLoaded}
		<div class="p-4">
			<p class="mb-3 text-xs font-medium text-muted-foreground">Language Coverage</p>
			<div class="space-y-2.5">
				{#each (['id', 'en'] as const) as lang}
					{@const pct = translations.stats.coverage[lang]}
					<div class="space-y-1">
						<div class="flex items-center justify-between">
							<span class="text-xs font-medium uppercase text-muted-foreground">
								{lang === 'id' ? 'Indonesian' : 'English'}
							</span>
							<span class={cn('text-xs font-semibold tabular-nums',
								pct === 100 ? 'text-success' : pct >= 80 ? 'text-warning' : 'text-danger')}>
								{pct}%
							</span>
						</div>
						<Progress value={pct}
							indicatorClass={pct === 100 ? 'bg-success' : pct >= 80 ? 'bg-warning' : 'bg-danger'} />
					</div>
				{/each}
			</div>
		</div>
	{/if}
</aside>
