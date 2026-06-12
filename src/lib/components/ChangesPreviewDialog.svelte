<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import type { ChangeEntry } from '$lib/types';
	import { cn } from '$lib/utils';
	import { Button } from '$lib/components/ui/button';
	import { Badge } from '$lib/components/ui/badge';
	import { ScrollArea } from '$lib/components/ui/scroll-area';
	import * as Dialog from '$lib/components/ui/dialog';
	import { Plus, Pencil, Trash2, Save, AlertTriangle } from 'lucide-svelte';

	let { onClose, onConfirm }: { onClose: () => void; onConfirm: () => void } = $props();

	const changes = $derived(translations.changes);
	const added = $derived(changes.filter((c) => c.type === 'added'));
	const modified = $derived(changes.filter((c) => c.type === 'modified'));
	const deleted = $derived(changes.filter((c) => c.type === 'deleted'));

	function typeConfig(type: ChangeEntry['type']) {
		if (type === 'added') return { label: 'Added', badgeVariant: 'success' as const, icon: Plus };
		if (type === 'modified') return { label: 'Modified', badgeVariant: 'warning' as const, icon: Pencil };
		return { label: 'Deleted', badgeVariant: 'danger' as const, icon: Trash2 };
	}

	let open = $state(true);

	function handleClose() {
		open = false;
		onClose();
	}
</script>

<Dialog.Root {open} onOpenChange={(v: string) => !v && handleClose()}>
	<Dialog.Content class="flex h-[90vh] max-h-[90vh] w-full max-w-2xl flex-col gap-0 p-0 sm:h-[80vh] sm:max-h-[80vh]">
		<Dialog.Header class="border-b border-border px-5 py-4">
			<Dialog.Title>Preview Changes</Dialog.Title>
			<Dialog.Description>
				{changes.length} change{changes.length !== 1 ? 's' : ''} will be saved to sigma-frontend
			</Dialog.Description>
		</Dialog.Header>

		{#if changes.length === 0}
			<div class="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
				<div class="flex size-12 items-center justify-center rounded-full bg-muted">
					<AlertTriangle class="size-6 text-muted-foreground" />
				</div>
				<div>
					<p class="font-medium text-foreground">No changes to save</p>
					<p class="mt-0.5 text-sm text-muted-foreground">Edit some keys first before saving.</p>
				</div>
			</div>
		{:else}
			<!-- Summary bar -->
			<div class="flex items-center gap-3 border-b border-border px-5 py-2.5">
				{#if added.length > 0}
					<Badge variant="success" class="gap-1.5">
						<Plus class="size-3" />
						{added.length} added
					</Badge>
				{/if}
				{#if modified.length > 0}
					<Badge variant="warning" class="gap-1.5">
						<Pencil class="size-3" />
						{modified.length} modified
					</Badge>
				{/if}
				{#if deleted.length > 0}
					<Badge variant="danger" class="gap-1.5">
						<Trash2 class="size-3" />
						{deleted.length} deleted
					</Badge>
				{/if}
			</div>

			<!-- Changes list -->
			<ScrollArea class="flex-1 p-4">
				<div class="space-y-2">
					{#each changes as change}
						{@const cfg = typeConfig(change.type)}
						{@const Icon = cfg.icon}
						<div class={cn(
							'rounded-lg border p-3',
							change.type === 'added' && 'border-success/20 bg-success/5',
							change.type === 'modified' && 'border-warning/20 bg-warning/5',
							change.type === 'deleted' && 'border-danger/20 bg-danger/5'
						)}>
							<div class="mb-2 flex items-center gap-2">
								<Icon class={cn(
									'size-3.5 shrink-0',
									change.type === 'added' && 'text-success',
									change.type === 'modified' && 'text-warning',
									change.type === 'deleted' && 'text-danger'
								)} />
								<span class="flex-1 break-all font-mono text-xs font-medium text-foreground">{change.key}</span>
								<Badge variant={cfg.badgeVariant} class="shrink-0 text-xs">{cfg.label}</Badge>
							</div>

							{#if change.type === 'added'}
								<div class="space-y-1">
									{#each Object.entries(change.after) as [lang, val]}
										{#if val}
											<div class="flex items-start gap-2">
												<span class="mt-0.5 w-5 shrink-0 text-xs font-bold uppercase text-success">{lang}</span>
												<span class="rounded bg-success/10 px-1.5 py-0.5 font-mono text-xs text-success">+ {val}</span>
											</div>
										{/if}
									{/each}
								</div>
							{:else if change.type === 'deleted'}
								<div class="space-y-1">
									{#each Object.entries(change.before) as [lang, val]}
										{#if val}
											<div class="flex items-start gap-2">
												<span class="mt-0.5 w-5 shrink-0 text-xs font-bold uppercase text-danger">{lang}</span>
												<span class="rounded bg-danger/10 px-1.5 py-0.5 font-mono text-xs text-danger line-through">- {val}</span>
											</div>
										{/if}
									{/each}
								</div>
							{:else}
								<div class="space-y-1.5">
									{#each (['id', 'en'] as const) as lang}
										{@const before = change.before[lang]}
										{@const after = change.after[lang]}
										{#if before !== after}
											<div class="flex items-start gap-2">
												<span class="mt-0.5 w-5 shrink-0 text-xs font-bold uppercase text-muted-foreground">{lang}</span>
												<div class="flex flex-1 flex-col gap-0.5">
													{#if before}
														<span class="rounded bg-danger/10 px-1.5 py-0.5 font-mono text-xs text-danger line-through">- {before}</span>
													{/if}
													{#if after}
														<span class="rounded bg-success/10 px-1.5 py-0.5 font-mono text-xs text-success">+ {after}</span>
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
			</ScrollArea>
		{/if}

		<Dialog.Footer class="border-t border-border px-5 py-3">
			<Button variant="outline" onclick={handleClose}>Cancel</Button>
			<Button onclick={onConfirm} disabled={changes.length === 0}>
				<Save class="size-4" />
				Confirm & Save
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
