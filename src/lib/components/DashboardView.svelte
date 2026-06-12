<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import { Badge } from '$lib/components/ui/badge';
	import { Card, CardContent, CardHeader, CardTitle } from '$lib/components/ui/card';
	import { Progress } from '$lib/components/ui/progress';
	import { Separator } from '$lib/components/ui/separator';
	import { cn } from '$lib/utils';
	import { Key, CheckCircle, AlertCircle, Globe, TrendingUp } from 'lucide-svelte';

	const statCards = $derived([
		{ label: 'Total Keys',  value: translations.stats.totalKeys,    icon: Key,         color: 'text-brand',   bg: 'bg-brand/10'   },
		{ label: 'Complete',    value: translations.stats.completeKeys,  icon: CheckCircle, color: 'text-success', bg: 'bg-success/10' },
		{ label: 'Missing',     value: translations.stats.missingKeys,   icon: AlertCircle, color: 'text-warning', bg: 'bg-warning/10' },
		{ label: 'Languages',   value: 2,                                icon: Globe,       color: 'text-foreground', bg: 'bg-muted'   }
	]);
</script>

<div class="h-full overflow-y-auto">
	<div class="mx-auto max-w-3xl space-y-4 p-4 md:space-y-6 md:p-6">

		<div>
			<h1 class="text-lg font-semibold text-foreground md:text-xl">Dashboard</h1>
			<p class="mt-0.5 text-sm text-muted-foreground">Translation coverage overview</p>
		</div>

		<!-- Stat cards: 2-col on mobile, 4-col on md+ -->
		<div class="grid grid-cols-2 gap-3 md:grid-cols-4">
			{#each statCards as card}
				{@const Icon = card.icon}
				<Card>
					<CardContent class="p-3 md:p-4">
						<div class="flex items-center gap-2 md:gap-2.5">
							<div class={cn('flex size-7 items-center justify-center rounded-lg md:size-8', card.bg)}>
								<Icon class={cn('size-3.5 md:size-4', card.color)} />
							</div>
							<div>
								<p class="text-xs text-muted-foreground">{card.label}</p>
								<p class={cn('text-lg font-bold tabular-nums md:text-xl', card.color)}>{card.value}</p>
							</div>
						</div>
					</CardContent>
				</Card>
			{/each}
		</div>

		<!-- Language Coverage -->
		<Card>
			<CardHeader class="pb-3">
				<CardTitle class="text-sm">Language Coverage</CardTitle>
			</CardHeader>
			<CardContent class="space-y-4">
				{#each ['id', 'en'] as lang}
					{@const pct = translations.stats.coverage[lang as 'id' | 'en']}
					{@const label = lang === 'id' ? 'Indonesian' : 'English'}
					{@const colorClass = pct === 100 ? 'text-success' : pct >= 80 ? 'text-warning' : 'text-danger'}
					{@const barClass  = pct === 100 ? 'bg-success'  : pct >= 80 ? 'bg-warning'  : 'bg-danger'}
					{@const variant   = pct === 100 ? 'success' as const : pct >= 80 ? 'warning' as const : 'danger' as const}
					<div class="space-y-1.5">
						<div class="flex items-center justify-between">
							<div class="flex items-center gap-2">
								<span class="text-sm font-medium text-foreground">{label}</span>
								<Badge {variant} class="text-xs">{pct}%</Badge>
							</div>
							<span class={cn('text-xs tabular-nums', colorClass)}>
								{Math.round(pct / 100 * translations.stats.totalKeys)}/{translations.stats.totalKeys}
							</span>
						</div>
						<Progress value={pct} indicatorClass={barClass} />
					</div>
				{/each}
			</CardContent>
		</Card>

		<!-- Namespace breakdown -->
		<Card>
			<CardHeader class="pb-3">
				<CardTitle class="text-sm">Coverage by Namespace</CardTitle>
			</CardHeader>
			<CardContent>
				<div class="space-y-3">
					{#each translations.namespaces as ns, i}
						{@const total    = ns.keys.length}
						{@const complete = ns.keys.filter((k) => k.status === 'complete').length}
						{@const missing  = total - complete}
						{@const pct      = total > 0 ? Math.round((complete / total) * 100) : 0}
						{#if i > 0}<Separator class="my-1" />{/if}
						<div class="space-y-1.5">
							<div class="flex items-center justify-between">
								<div class="flex items-center gap-2">
									<span class="text-sm font-medium capitalize text-foreground">{ns.label}</span>
									{#if missing > 0}
										<Badge variant="warning" class="text-xs">{missing} missing</Badge>
									{:else}
										<Badge variant="success" class="text-xs">Complete</Badge>
									{/if}
								</div>
								<span class="text-xs tabular-nums text-muted-foreground">{complete}/{total}</span>
							</div>
							<Progress value={pct}
								indicatorClass={pct === 100 ? 'bg-success' : pct >= 80 ? 'bg-brand' : 'bg-warning'} />
						</div>
					{/each}
				</div>
			</CardContent>
		</Card>

		<!-- Unsaved changes indicator -->
		{#if translations.changes.length > 0}
			<Card class="border-warning/30 bg-warning/5">
				<CardContent class="p-4">
					<div class="flex items-center gap-3">
						<div class="flex size-8 items-center justify-center rounded-lg bg-warning/10">
							<TrendingUp class="size-4 text-warning" />
						</div>
						<div class="min-w-0 flex-1">
							<p class="text-sm font-medium text-foreground">Unsaved Changes</p>
							<p class="truncate text-xs text-muted-foreground">
								{translations.changes.filter(c=>c.type==='added').length} added ·
								{translations.changes.filter(c=>c.type==='modified').length} modified ·
								{translations.changes.filter(c=>c.type==='deleted').length} deleted
							</p>
						</div>
						<Badge variant="warning" class="shrink-0">{translations.changes.length}</Badge>
					</div>
				</CardContent>
			</Card>
		{/if}
	</div>
</div>
