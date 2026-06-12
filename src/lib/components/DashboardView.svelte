<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import { Key, CheckCircle, AlertCircle, Globe } from 'lucide-svelte';

	const LANG_LABELS: Record<string, string> = { id: 'Indonesian', en: 'English' };
</script>

<div class="space-y-6 p-6">
	<div>
		<h1 class="text-xl font-semibold text-foreground">Dashboard</h1>
		<p class="text-sm text-muted-foreground">Translation coverage overview</p>
	</div>

	<!-- Stats Cards -->
	<div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
		<div class="rounded-lg border border-border bg-card p-4">
			<div class="flex items-center gap-2">
				<Key class="size-4 text-muted-foreground" />
				<span class="text-xs text-muted-foreground">Total Keys</span>
			</div>
			<div class="mt-2 text-2xl font-semibold text-foreground">{translations.stats.totalKeys}</div>
		</div>
		<div class="rounded-lg border border-border bg-card p-4">
			<div class="flex items-center gap-2">
				<CheckCircle class="size-4 text-emerald-500" />
				<span class="text-xs text-muted-foreground">Complete</span>
			</div>
			<div class="mt-2 text-2xl font-semibold text-emerald-500">{translations.stats.completeKeys}</div>
		</div>
		<div class="rounded-lg border border-border bg-card p-4">
			<div class="flex items-center gap-2">
				<AlertCircle class="size-4 text-amber-500" />
				<span class="text-xs text-muted-foreground">Missing</span>
			</div>
			<div class="mt-2 text-2xl font-semibold text-amber-500">{translations.stats.missingKeys}</div>
		</div>
		<div class="rounded-lg border border-border bg-card p-4">
			<div class="flex items-center gap-2">
				<Globe class="size-4 text-primary" />
				<span class="text-xs text-muted-foreground">Languages</span>
			</div>
			<div class="mt-2 text-2xl font-semibold text-foreground">2</div>
		</div>
	</div>

	<!-- Language Coverage -->
	<div class="rounded-lg border border-border bg-card p-4">
		<h2 class="mb-4 text-sm font-medium text-foreground">Language Coverage</h2>
		<div class="space-y-4">
			{#each ['id', 'en'] as lang}
				{@const pct = translations.stats.coverage[lang as 'id' | 'en']}
				<div>
					<div class="mb-1.5 flex items-center justify-between">
						<span class="text-sm text-foreground">{LANG_LABELS[lang]}</span>
						<span class="text-sm font-medium {pct === 100 ? 'text-emerald-500' : pct >= 80 ? 'text-amber-500' : 'text-red-500'}">{pct}%</span>
					</div>
					<div class="h-2 overflow-hidden rounded-full bg-secondary">
						<div
							class="h-full rounded-full transition-all duration-500 {pct === 100 ? 'bg-emerald-500' : pct >= 80 ? 'bg-amber-500' : 'bg-red-500'}"
							style="width: {pct}%"
						></div>
					</div>
				</div>
			{/each}
		</div>
	</div>

	<!-- Per Namespace -->
	<div class="rounded-lg border border-border bg-card p-4">
		<h2 class="mb-4 text-sm font-medium text-foreground">Coverage by Namespace</h2>
		<div class="space-y-3">
			{#each translations.namespaces as ns}
				{@const total = ns.keys.length}
				{@const complete = ns.keys.filter((k) => k.status === 'complete').length}
				{@const pct = total > 0 ? Math.round((complete / total) * 100) : 0}
				<div>
					<div class="mb-1 flex items-center justify-between">
						<div class="flex items-center gap-2">
							<span class="text-sm font-medium text-foreground">{ns.label}</span>
							<span class="text-xs text-muted-foreground">{complete}/{total}</span>
						</div>
						<span class="text-xs text-muted-foreground">{pct}%</span>
					</div>
					<div class="h-1.5 overflow-hidden rounded-full bg-secondary">
						<div
							class="h-full rounded-full bg-primary transition-all duration-500"
							style="width: {pct}%"
						></div>
					</div>
				</div>
			{/each}
		</div>
	</div>
</div>
