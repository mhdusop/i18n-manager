<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import { cn } from '$lib/utils';
	import { Button } from '$lib/components/ui/button';
	import { Badge } from '$lib/components/ui/badge';
	import { Input } from '$lib/components/ui/input';
	import { Separator } from '$lib/components/ui/separator';
	import {
		Search, Plus, ChevronDown, ChevronRight,
		CheckCircle, AlertCircle, Circle, Trash2
	} from 'lucide-svelte';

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

	function isDirty(key: string): boolean {
		return translations.changes.some((c) => c.key === key);
	}
</script>

<div class="flex h-full overflow-hidden">
	<!-- Namespace list -->
	<aside class="flex h-full w-48 shrink-0 flex-col border-r border-border bg-card/30">
		<div class="border-b border-border px-3 py-2.5">
			<p class="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">Namespaces</p>
		</div>
		<div class="flex-1 overflow-y-auto p-1.5">
			{#each translations.namespaces as ns}
				{@const missing = ns.keys.filter((k) => k.status !== 'complete').length}
				{@const dirty = ns.keys.some((k) => isDirty(k.key))}
				{@const isActive = translations.selectedNamespace === ns.id}
				<button
					onclick={() => {
						translations.selectedNamespace = ns.id;
						translations.expandedKey = null;
						confirmDeleteKey = null;
					}}
					class={cn(
						'group flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-sm transition-all',
						isActive
							? 'bg-brand/10 text-brand font-medium'
							: 'text-muted-foreground hover:bg-accent hover:text-foreground'
					)}
				>
					<span class="flex items-center gap-1.5 truncate">
						<span class="truncate capitalize">{ns.label}</span>
						{#if dirty}
							<span class="size-1.5 shrink-0 rounded-full bg-warning" title="Has unsaved changes"></span>
						{/if}
					</span>
					{#if missing > 0}
						<Badge variant="warning" class="h-4 min-w-4 shrink-0 justify-center px-1 text-xs leading-none">
							{missing}
						</Badge>
					{/if}
				</button>
			{/each}
		</div>
	</aside>

	<!-- Editor -->
	<div class="flex flex-1 flex-col overflow-hidden">
		<!-- Toolbar -->
		<div class="flex items-center gap-2 border-b border-border px-4 py-2.5">
			<div class="relative flex-1">
				<Search class="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
				<Input
					placeholder="Search keys or values..."
					bind:value={translations.searchQuery}
					class="h-8 pl-8 text-xs"
				/>
			</div>
			<div class="flex overflow-hidden rounded-md border border-border">
				{#each (['all', 'missing', 'complete'] as const) as filter}
					<button
						onclick={() => (translations.filterStatus = filter)}
						class={cn(
							'px-3 py-1.5 text-xs font-medium transition-colors',
							translations.filterStatus === filter
								? 'bg-brand text-white'
								: 'text-muted-foreground hover:bg-accent'
						)}
					>
						{filter === 'all' ? 'All' : filter === 'missing' ? 'Missing' : 'Complete'}
					</button>
				{/each}
			</div>
			<Button variant="outline" size="sm" onclick={() => (showAddKey = !showAddKey)}>
				<Plus class="size-3.5" />
				Add Key
			</Button>
		</div>

		<!-- Add key row -->
		{#if showAddKey}
			<div class="flex items-center gap-2 border-b border-border bg-muted/30 px-4 py-2.5">
				<span class="shrink-0 text-xs text-muted-foreground">{translations.selectedNamespace}.</span>
				<Input
					placeholder="key.name"
					bind:value={newKeyInput}
					onkeydown={(e) => e.key === 'Enter' && handleAddKey()}
					class="h-7 flex-1 text-xs"
				/>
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
					<div class={cn(
						'border-b border-border/40',
						dirty && 'border-l-2 border-l-warning'
					)}>
						<!-- Row header -->
						<div
							class={cn(
								'group flex items-center gap-2 px-4 py-2.5 transition-colors',
								isConfirmingDelete ? 'bg-danger/5' : 'hover:bg-accent/30'
							)}
						>
							<button
								onclick={() => !isConfirmingDelete && toggleKey(entry.key)}
								class="flex flex-1 items-center gap-2 text-left"
							>
								<span class="shrink-0 text-muted-foreground">
									{#if isExpanded}
										<ChevronDown class="size-3.5" />
									{:else}
										<ChevronRight class="size-3.5" />
									{/if}
								</span>
								{#if entry.status === 'complete'}
									<CheckCircle class="size-3.5 shrink-0 text-success" />
								{:else if entry.status === 'missing'}
									<Circle class="size-3.5 shrink-0 text-muted-foreground/50" />
								{:else}
									<AlertCircle class="size-3.5 shrink-0 text-warning" />
								{/if}
								<span class="flex-1 font-mono text-xs text-foreground">{entry.key}</span>
								{#if dirty}
									<Badge variant="warning" class="h-4 px-1.5 text-xs">edited</Badge>
								{/if}
								{#if !isExpanded && !isConfirmingDelete && entry.values.id}
									<span class="max-w-48 truncate text-xs text-muted-foreground">{entry.values.id}</span>
								{/if}
							</button>

							{#if !isConfirmingDelete}
								<button
									onclick={(e) => handleDelete(entry.key, e)}
									title="Delete key"
									class="shrink-0 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-danger/10 hover:text-danger group-hover:opacity-100"
								>
									<Trash2 class="size-3.5" />
								</button>
							{:else}
								<div class="flex items-center gap-2">
									<span class="text-xs text-danger">Delete this key?</span>
									<Button variant="destructive" size="sm" onclick={() => confirmDelete(entry.key)}>
										Delete
									</Button>
									<Button variant="ghost" size="sm" onclick={() => (confirmDeleteKey = null)}>
										Cancel
									</Button>
								</div>
							{/if}
						</div>

						<!-- Expanded edit panel -->
						{#if isExpanded}
							<div class="space-y-2 bg-muted/20 px-4 pb-3 pt-1.5">
								{#each (['id', 'en'] as const) as lang}
									<div class="flex items-center gap-3">
										<span class="w-6 shrink-0 text-center text-xs font-bold uppercase text-muted-foreground">{lang}</span>
										<Input
											value={entry.values[lang]}
											placeholder={lang === 'id' ? 'Nilai bahasa Indonesia...' : 'English value...'}
											oninput={(e) =>
												translations.updateValue(
													entry.key,
													lang,
													(e.target as HTMLInputElement).value
												)}
											class="h-8 flex-1 text-sm"
										/>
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
