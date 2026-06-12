<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import { cn } from '$lib/utils';
	import { LayoutDashboard, FileText, AlertCircle, Languages } from 'lucide-svelte';
	import type { ViewMode } from '$lib/types';

	const navItems: { view: ViewMode; label: string; icon: typeof LayoutDashboard }[] = [
		{ view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
		{ view: 'editor', label: 'Key Editor', icon: FileText },
		{ view: 'missing', label: 'Missing Keys', icon: AlertCircle }
	];
</script>

<aside class="flex h-full w-56 flex-col border-r border-border bg-card">
	<div class="flex items-center gap-2 border-b border-border px-4 py-4">
		<Languages class="size-5 text-primary" />
		<span class="text-sm font-semibold text-foreground">i18n Manager</span>
	</div>

	<nav class="flex flex-col gap-1 p-2">
		{#each navItems as item}
			{@const Icon = item.icon}
			<button
				onclick={() => (translations.selectedView = item.view)}
				class={cn(
					'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors',
					translations.selectedView === item.view
						? 'bg-primary/10 text-primary'
						: 'text-muted-foreground hover:bg-accent hover:text-foreground'
				)}
			>
				<Icon class="size-4" />
				{item.label}
				{#if item.view === 'missing' && translations.stats.missingKeys > 0}
					<span class="ml-auto rounded-full bg-destructive px-1.5 py-0.5 text-xs font-medium text-destructive-foreground">
						{translations.stats.missingKeys}
					</span>
				{/if}
			</button>
		{/each}
	</nav>

	{#if translations.isLoaded}
		<div class="mt-auto border-t border-border p-3">
			<div class="text-xs text-muted-foreground">Coverage</div>
			<div class="mt-1.5 space-y-1.5">
				{#each ['id', 'en'] as lang}
					<div class="flex items-center gap-2">
						<span class="w-5 text-xs font-medium text-foreground uppercase">{lang}</span>
						<div class="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
							<div
								class="h-full rounded-full bg-primary transition-all"
								style="width: {translations.stats.coverage[lang as 'id' | 'en']}%"
							></div>
						</div>
						<span class="w-8 text-right text-xs text-muted-foreground">
							{translations.stats.coverage[lang as 'id' | 'en']}%
						</span>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</aside>
