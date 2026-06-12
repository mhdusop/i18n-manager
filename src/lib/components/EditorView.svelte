<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import { cn } from '$lib/utils';
	import {
		Search, Plus, ChevronDown, ChevronRight,
		CheckCircle, AlertCircle, Circle, Trash2, Pencil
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

	// dirty indicator: is this key changed from original?
	function isDirty(key: string): boolean {
		return translations.changes.some((c) => c.key === key);
	}
</script>

<div class="flex h-full">
	<!-- Namespace Sidebar -->
	<div class="flex h-full w-48 flex-shrink-0 flex-col border-r border-border">
		<div class="border-b border-border p-2">
			<p class="px-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Namespaces</p>
		</div>
		<div class="flex-1 overflow-y-auto p-1">
			{#each translations.namespaces as ns}
				{@const missing = ns.keys.filter((k) => k.status !== 'complete').length}
				{@const dirty = ns.keys.some((k) => isDirty(k.key))}
				<button
					onclick={() => {
						translations.selectedNamespace = ns.id;
						translations.expandedKey = null;
						confirmDeleteKey = null;
					}}
					class={cn(
						'flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-sm transition-colors',
						translations.selectedNamespace === ns.id
							? 'bg-primary/10 text-primary'
							: 'text-muted-foreground hover:bg-accent hover:text-foreground'
					)}
				>
					<span class="flex items-center gap-1.5">
						{ns.label}
						{#if dirty}
							<span class="size-1.5 rounded-full bg-amber-400" title="Has unsaved changes"></span>
						{/if}
					</span>
					{#if missing > 0}
						<span class="text-xs text-amber-500">{missing}</span>
					{/if}
				</button>
			{/each}
		</div>
	</div>

	<!-- Editor Area -->
	<div class="flex flex-1 flex-col overflow-hidden">
		<!-- Toolbar -->
		<div class="flex items-center gap-2 border-b border-border px-4 py-2">
			<div class="relative flex-1">
				<Search class="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
				<input
					type="text"
					placeholder="Search keys..."
					bind:value={translations.searchQuery}
					class="w-full rounded border border-border bg-secondary py-1.5 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
				/>
			</div>
			<div class="flex overflow-hidden rounded border border-border">
				{#each ['all', 'missing', 'complete'] as filter}
					<button
						onclick={() => (translations.filterStatus = filter as typeof translations.filterStatus)}
						class={cn(
							'px-2.5 py-1 text-xs transition-colors',
							translations.filterStatus === filter
								? 'bg-primary text-primary-foreground'
								: 'text-muted-foreground hover:bg-accent'
						)}
					>
						{filter.charAt(0).toUpperCase() + filter.slice(1)}
					</button>
				{/each}
			</div>
			<button
				onclick={() => (showAddKey = !showAddKey)}
				class="flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
			>
				<Plus class="size-3.5" />
				Add Key
			</button>
		</div>

		{#if showAddKey}
			<div class="flex items-center gap-2 border-b border-border bg-secondary/30 px-4 py-2">
				<span class="text-xs text-muted-foreground">{translations.selectedNamespace}.</span>
				<input
					type="text"
					placeholder="key.name"
					bind:value={newKeyInput}
					onkeydown={(e) => e.key === 'Enter' && handleAddKey()}
					class="flex-1 rounded border border-border bg-secondary px-2 py-1 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
				/>
				<button
					onclick={handleAddKey}
					class="rounded bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/90"
				>
					Add
				</button>
				<button onclick={() => (showAddKey = false)} class="text-xs text-muted-foreground hover:text-foreground">
					Cancel
				</button>
			</div>
		{/if}

		<!-- Key List -->
		<div class="flex-1 overflow-y-auto">
			{#if translations.filteredKeys.length === 0}
				<div class="flex h-32 items-center justify-center text-sm text-muted-foreground">
					No keys found
				</div>
			{:else}
				{#each translations.filteredKeys as entry}
					{@const isExpanded = translations.expandedKey === entry.key}
					{@const isConfirmingDelete = confirmDeleteKey === entry.key}
					{@const dirty = isDirty(entry.key)}
					<div class={cn('border-b border-border/50', dirty && 'border-l-2 border-l-amber-400/50')}>
						<!-- Key row header -->
						<div
							class={cn(
								'flex w-full items-center gap-2 px-4 py-2.5 transition-colors',
								isConfirmingDelete ? 'bg-red-500/5' : 'hover:bg-accent/30'
							)}
						>
							<button
								onclick={() => !isConfirmingDelete && toggleKey(entry.key)}
								class="flex flex-1 items-center gap-2 text-left"
							>
								{#if isExpanded}
									<ChevronDown class="size-3.5 shrink-0 text-muted-foreground" />
								{:else}
									<ChevronRight class="size-3.5 shrink-0 text-muted-foreground" />
								{/if}
								{#if entry.status === 'complete'}
									<CheckCircle class="size-3.5 shrink-0 text-emerald-500" />
								{:else if entry.status === 'missing'}
									<Circle class="size-3.5 shrink-0 text-muted-foreground" />
								{:else}
									<AlertCircle class="size-3.5 shrink-0 text-amber-500" />
								{/if}
								<span class="flex-1 font-mono text-xs text-foreground">{entry.key}</span>
								{#if dirty}
									<span class="rounded-full bg-amber-400/10 px-1.5 py-0.5 text-xs text-amber-400">edited</span>
								{/if}
								{#if !isExpanded && !isConfirmingDelete && entry.values.id}
									<span class="max-w-40 truncate text-xs text-muted-foreground">{entry.values.id}</span>
								{/if}
							</button>

							<!-- Action buttons -->
							{#if !isConfirmingDelete}
								<div class="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 [.border-b:hover_&]:opacity-100">
									<button
										onclick={(e) => handleDelete(entry.key, e)}
										title="Delete"
										class="rounded p-1 text-muted-foreground hover:bg-red-500/10 hover:text-red-400"
									>
										<Trash2 class="size-3" />
									</button>
								</div>
							{:else}
								<!-- Inline delete confirmation -->
								<div class="flex items-center gap-1.5">
									<span class="text-xs text-red-400">Delete this key?</span>
									<button
										onclick={() => confirmDelete(entry.key)}
										class="rounded bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-400 hover:bg-red-500/20"
									>
										Delete
									</button>
									<button
										onclick={() => (confirmDeleteKey = null)}
										class="rounded border border-border px-2 py-0.5 text-xs text-muted-foreground hover:bg-accent"
									>
										Cancel
									</button>
								</div>
							{/if}
						</div>

						<!-- Expanded edit panel -->
						{#if isExpanded}
							<div class="space-y-2 bg-secondary/20 px-4 pb-3 pt-1">
								{#each ['id', 'en'] as lang}
									<div class="flex items-start gap-2">
										<span class="mt-1 w-5 shrink-0 text-xs font-medium uppercase text-muted-foreground">{lang}</span>
										<input
											type="text"
											value={entry.values[lang as 'id' | 'en']}
											placeholder={lang === 'id' ? 'Nilai bahasa Indonesia...' : 'English value...'}
											oninput={(e) =>
												translations.updateValue(
													entry.key,
													lang as 'id' | 'en',
													(e.target as HTMLInputElement).value
												)}
											class="flex-1 rounded border border-border bg-card px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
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
