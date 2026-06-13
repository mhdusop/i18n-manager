<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import { cn } from '$lib/utils';
	import { Button } from '$lib/components/ui/button';
	import { Badge } from '$lib/components/ui/badge';
	import { Input } from '$lib/components/ui/input';
	import { Separator } from '$lib/components/ui/separator';
	import { Search, Plus, ChevronDown, ChevronRight, CheckCircle, AlertCircle, Circle, Trash2 } from 'lucide-svelte';

	let newKeyInput = $state('');
	let showAddKey = $state(false);
	let confirmDeleteKey = $state<string | null>(null);

	function toggleKey(key: string) {
		if (confirmDeleteKey) { confirmDeleteKey = null; return; }
		translations.expandedKey = translations.expandedKey === key ? null : key;
	}

	function handleAddKey() {
		if (!newKeyInput.trim() || !translations.selectedNamespace) return;
		translations.addKey(translations.selectedNamespace, newKeyInput.trim());
		newKeyInput = '';
		showAddKey = false;
	}

	function handleDelete(key: string, e: MouseEvent) {
		e.stopPropagation();
		confirmDeleteKey = key;
		translations.expandedKey = null;
	}

	function confirmDelete(key: string) {
		translations.deleteKey(key);
		confirmDeleteKey = null;
	}

	function isDirty(key: string) {
		return translations.changes.some((c) => c.key === key);
	}
</script>

<div class="flex h-full flex-col overflow-hidden lg:flex-row">

	<!-- ── Namespace list: desktop sidebar / mobile tabs ────────── -->

	<!-- Desktop: vertical sidebar -->
	<aside class="hidden h-full w-48 shrink-0 flex-col border-r border-border bg-card/30 lg:flex">
		<div class="border-b border-border px-3 py-2.5">
			<p class="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">Namespaces</p>
		</div>
		<div class="flex-1 overflow-y-auto p-1.5">
			{#each translations.namespaces as ns}
				{@const missing = ns.keys.filter((k) => k.status !== 'complete').length}
				{@const dirty = ns.keys.some((k) => isDirty(k.key))}
				{@const isActive = translations.selectedNamespace === ns.id}
				<button
					onclick={() => { translations.selectedNamespace = ns.id; translations.expandedKey = null; confirmDeleteKey = null; }}
					class={cn(
						'group flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-sm transition-all',
						isActive ? 'bg-brand/10 font-medium text-brand' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
					)}
				>
					<span class="flex items-center gap-1.5 truncate capitalize">
						{ns.label}
						{#if dirty}<span class="size-1.5 shrink-0 rounded-full bg-warning" title="Unsaved changes"></span>{/if}
					</span>
					{#if missing > 0}
						<Badge variant="warning" class="h-4 min-w-4 shrink-0 justify-center px-1 text-xs leading-none">{missing}</Badge>
					{/if}
				</button>
			{/each}
		</div>
	</aside>

	<!-- Mobile: horizontal scrollable tab strip -->
	<div class="flex shrink-0 overflow-x-auto border-b border-border bg-card/30 px-2 pt-2 lg:hidden">
		{#each translations.namespaces as ns}
			{@const isActive = translations.selectedNamespace === ns.id}
			{@const dirty = ns.keys.some((k) => isDirty(k.key))}
			<button
				onclick={() => { translations.selectedNamespace = ns.id; translations.expandedKey = null; confirmDeleteKey = null; }}
				class={cn(
					'flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-t-md px-3 py-1.5 text-xs font-medium transition-all',
					isActive
						? 'border border-b-0 border-border bg-background text-brand'
						: 'text-muted-foreground hover:text-foreground'
				)}
			>
				<span class="capitalize">{ns.label}</span>
				{#if dirty}<span class="size-1.5 shrink-0 rounded-full bg-warning"></span>{/if}
			</button>
		{/each}
	</div>

	<!-- ── Editor area ──────────────────────────────────────────── -->
	<div class="flex flex-1 flex-col overflow-hidden">

		<!-- Toolbar -->
		<div class="flex items-center gap-2 border-b border-border px-3 py-2 md:px-4">
			<div class="relative flex-1">
				<Search class="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
				<Input placeholder="Search keys..." bind:value={translations.searchQuery} class="h-8 pl-8 text-xs" />
			</div>
			<!-- Filter tabs (hidden on xs, show on sm+) -->
			<div class="hidden overflow-hidden rounded-md border border-border sm:flex">
				{#each (['all', 'missing', 'complete'] as const) as filter}
					<button
						onclick={() => (translations.filterStatus = filter)}
						class={cn('px-3 py-1.5 text-xs font-medium transition-colors',
							translations.filterStatus === filter ? 'bg-brand text-white' : 'text-muted-foreground hover:bg-accent')}
					>
						{filter === 'all' ? 'All' : filter === 'missing' ? 'Missing' : 'Done'}
					</button>
				{/each}
			</div>
			<!-- Filter compact (xs only) -->
			<select
				value={translations.filterStatus}
				onchange={(e) => (translations.filterStatus = (e.target as HTMLSelectElement).value as typeof translations.filterStatus)}
				class="h-8 rounded-md border border-border bg-card px-2 text-xs text-foreground sm:hidden"
			>
				<option value="all">All</option>
				<option value="missing">Missing</option>
				<option value="complete">Done</option>
			</select>
			<Button variant="outline" size="sm" onclick={() => (showAddKey = !showAddKey)}>
				<Plus class="size-3.5" />
				<span class="hidden sm:inline">Add Key</span>
			</Button>
		</div>

		<!-- Add key row -->
		{#if showAddKey}
			<div class="flex items-center gap-2 border-b border-border bg-muted/30 px-3 py-2 md:px-4">
				<span class="hidden shrink-0 text-xs text-muted-foreground sm:inline">{translations.selectedNamespace}.</span>
				<Input placeholder="key.name" bind:value={newKeyInput}
					onkeydown={(e) => e.key === 'Enter' && handleAddKey()} class="h-7 flex-1 text-xs" />
				<Button size="sm" onclick={handleAddKey}>Add</Button>
				<Button variant="ghost" size="sm" onclick={() => (showAddKey = false)}>Cancel</Button>
			</div>
		{/if}

		<!-- Key list -->
		<div class="flex-1 overflow-y-auto">
			{#if translations.filteredKeys.length === 0}
				<div class="flex h-32 items-center justify-center">
					<p class="text-sm text-muted-foreground">No keys found</p>
				</div>
			{:else}
				{#each translations.filteredKeys as entry}
					{@const isExpanded = translations.expandedKey === entry.key}
					{@const isConfirmingDelete = confirmDeleteKey === entry.key}
					{@const dirty = isDirty(entry.key)}
					<div class={cn('border-b border-border/40', dirty && 'border-l-2 border-l-warning')}>
						<div class={cn('group flex items-center gap-2 px-3 py-2.5 transition-colors md:px-4',
							isConfirmingDelete ? 'bg-danger/5' : 'hover:bg-accent/30')}>
							<button onclick={() => !isConfirmingDelete && toggleKey(entry.key)}
								class="flex flex-1 items-center gap-2 text-left min-w-0">
								<span class="shrink-0 text-muted-foreground">
									{#if isExpanded}<ChevronDown class="size-3.5" />{:else}<ChevronRight class="size-3.5" />{/if}
								</span>
								{#if entry.status === 'complete'}
									<CheckCircle class="size-3.5 shrink-0 text-success" />
								{:else if entry.status === 'missing'}
									<Circle class="size-3.5 shrink-0 text-muted-foreground/50" />
								{:else}
									<AlertCircle class="size-3.5 shrink-0 text-warning" />
								{/if}
								<span class="min-w-0 flex-1 truncate font-mono text-xs text-foreground">{entry.key}</span>
								{#if dirty}
									<Badge variant="warning" class="hidden h-4 shrink-0 px-1.5 text-xs sm:flex">edited</Badge>
								{/if}
								{#if !isExpanded && !isConfirmingDelete && entry.values.id}
									<span class="hidden max-w-32 truncate text-xs text-muted-foreground md:inline">{entry.values.id}</span>
								{/if}
							</button>

							{#if !isConfirmingDelete}
								<button onclick={(e) => handleDelete(entry.key, e)}
									class="shrink-0 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-danger/10 hover:text-danger group-hover:opacity-100">
									<Trash2 class="size-3.5" />
								</button>
							{:else}
								<div class="flex shrink-0 items-center gap-1.5">
									<span class="hidden text-xs text-danger sm:inline">Delete?</span>
									<Button variant="destructive" size="sm" onclick={() => confirmDelete(entry.key)}>Delete</Button>
									<Button variant="ghost" size="sm" onclick={() => (confirmDeleteKey = null)}>Cancel</Button>
								</div>
							{/if}
						</div>

						{#if isExpanded}
							<div class="space-y-2 bg-muted/20 px-3 pb-3 pt-1.5 md:px-4">
								{#each (['id', 'en'] as const) as lang}
									<div class="flex items-center gap-2 sm:gap-3">
										<span class="w-6 shrink-0 text-center text-xs font-bold uppercase text-muted-foreground">{lang}</span>
										<Input
											value={entry.values[lang]}
											placeholder={lang === 'id' ? 'Nilai Indonesia...' : 'English value...'}
											oninput={(e) => translations.updateValue(entry.key, lang, (e.target as HTMLInputElement).value)}
											class="h-8 flex-1 text-sm" />
									</div>
								{/each}
							</div>
						{/if}
					</div>
				{/each}
			{/if}
		</div>
	</div>
</div>
