<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import type { ChangeEntry } from '$lib/types';
	import { cn } from '$lib/utils';
	import { X, Plus, Pencil, Trash2, Save, AlertTriangle } from 'lucide-svelte';

	let { onClose, onConfirm }: { onClose: () => void; onConfirm: () => void } = $props();

	const changes = $derived(translations.changes);
	const added = $derived(changes.filter((c) => c.type === 'added'));
	const modified = $derived(changes.filter((c) => c.type === 'modified'));
	const deleted = $derived(changes.filter((c) => c.type === 'deleted'));

	const LANG_LABELS = { id: 'ID', en: 'EN' };

	function typeConfig(type: ChangeEntry['type']) {
		if (type === 'added') return { label: 'Added', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', icon: Plus };
		if (type === 'modified') return { label: 'Modified', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', icon: Pencil };
		return { label: 'Deleted', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20', icon: Trash2 };
	}
</script>

<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
	<div class="flex h-[80vh] w-full max-w-2xl flex-col rounded-xl border border-border bg-card shadow-2xl">
		<!-- Header -->
		<div class="flex items-center justify-between border-b border-border px-5 py-4">
			<div>
				<h2 class="text-base font-semibold text-foreground">Preview Changes</h2>
				<p class="text-sm text-muted-foreground">
					{changes.length} change{changes.length !== 1 ? 's' : ''} will be saved to sigma-frontend
				</p>
			</div>
			<button onclick={onClose} class="text-muted-foreground hover:text-foreground">
				<X class="size-5" />
			</button>
		</div>

		{#if changes.length === 0}
			<div class="flex flex-1 flex-col items-center justify-center gap-2 text-center">
				<AlertTriangle class="size-8 text-muted-foreground" />
				<p class="text-sm font-medium text-foreground">No changes to save</p>
				<p class="text-xs text-muted-foreground">Edit some keys first before saving.</p>
			</div>
		{:else}
			<!-- Summary bar -->
			<div class="flex gap-4 border-b border-border px-5 py-2.5">
				{#if added.length > 0}
					<span class="flex items-center gap-1.5 text-xs text-emerald-400">
						<Plus class="size-3.5" />
						{added.length} added
					</span>
				{/if}
				{#if modified.length > 0}
					<span class="flex items-center gap-1.5 text-xs text-amber-400">
						<Pencil class="size-3.5" />
						{modified.length} modified
					</span>
				{/if}
				{#if deleted.length > 0}
					<span class="flex items-center gap-1.5 text-xs text-red-400">
						<Trash2 class="size-3.5" />
						{deleted.length} deleted
					</span>
				{/if}
			</div>

			<!-- Change list -->
			<div class="flex-1 overflow-y-auto p-4 space-y-2">
				{#each changes as change}
					{@const cfg = typeConfig(change.type)}
					{@const Icon = cfg.icon}
					<div class={cn('rounded-lg border p-3', cfg.bg)}>
						<div class="mb-2 flex items-center gap-2">
							<Icon class={cn('size-3.5 shrink-0', cfg.color)} />
							<span class="font-mono text-xs font-medium text-foreground">{change.key}</span>
							<span class={cn('ml-auto text-xs font-medium', cfg.color)}>{cfg.label}</span>
						</div>

						{#if change.type === 'added'}
							<div class="space-y-1">
								{#each Object.entries(change.after) as [lang, val]}
									{#if val}
										<div class="flex items-start gap-2">
											<span class="mt-0.5 w-5 shrink-0 text-xs font-bold uppercase text-emerald-500">{lang}</span>
											<span class="rounded bg-emerald-500/10 px-1.5 py-0.5 font-mono text-xs text-emerald-300">+ {val}</span>
										</div>
									{/if}
								{/each}
							</div>
						{:else if change.type === 'deleted'}
							<div class="space-y-1">
								{#each Object.entries(change.before) as [lang, val]}
									{#if val}
										<div class="flex items-start gap-2">
											<span class="mt-0.5 w-5 shrink-0 text-xs font-bold uppercase text-red-500">{lang}</span>
											<span class="rounded bg-red-500/10 px-1.5 py-0.5 font-mono text-xs text-red-300 line-through">- {val}</span>
										</div>
									{/if}
								{/each}
							</div>
						{:else}
							<!-- modified: show before → after per language -->
							<div class="space-y-1.5">
								{#each ['id', 'en'] as lang}
									{@const before = change.before[lang as 'id' | 'en']}
									{@const after = change.after[lang as 'id' | 'en']}
									{#if before !== after}
										<div class="flex items-start gap-2">
											<span class="mt-0.5 w-5 shrink-0 text-xs font-bold uppercase text-muted-foreground">{lang}</span>
											<div class="flex flex-1 flex-col gap-0.5">
												{#if before}
													<span class="rounded bg-red-500/10 px-1.5 py-0.5 font-mono text-xs text-red-300 line-through">- {before}</span>
												{/if}
												{#if after}
													<span class="rounded bg-emerald-500/10 px-1.5 py-0.5 font-mono text-xs text-emerald-300">+ {after}</span>
												{/if}
											</div>
										</div>
									{/if}
								{/each}
							</div>
						{/if}
					</div>
				{/each}
			</div>
		{/if}

		<!-- Footer -->
		<div class="flex items-center justify-end gap-2 border-t border-border px-5 py-3">
			<button
				onclick={onClose}
				class="rounded border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-accent transition-colors"
			>
				Cancel
			</button>
			<button
				onclick={onConfirm}
				disabled={changes.length === 0}
				class="flex items-center gap-2 rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
			>
				<Save class="size-4" />
				Confirm & Save
			</button>
		</div>
	</div>
</div>
