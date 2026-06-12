<script lang="ts">
	import { onMount } from 'svelte';
	import { translations } from '$lib/stores/translations.svelte';
	import Sidebar from '$lib/components/Sidebar.svelte';
	import DashboardView from '$lib/components/DashboardView.svelte';
	import EditorView from '$lib/components/EditorView.svelte';
	import MissingView from '$lib/components/MissingView.svelte';
	import ImportDialog from '$lib/components/ImportDialog.svelte';
	import ExportDialog from '$lib/components/ExportDialog.svelte';
	import ChangesPreviewDialog from '$lib/components/ChangesPreviewDialog.svelte';
	import { Upload, Download, Database, RefreshCw, Save, CheckCircle, AlertCircle, FolderOpen } from 'lucide-svelte';

	let showImport = $state(false);
	let showExport = $state(false);
	let showChangesPreview = $state(false);

	onMount(() => {
		// restore from localStorage on every page load — no manual sync needed
		translations.loadFromLocalStorage();
	});
	let syncState = $state<'idle' | 'loading' | 'saving' | 'ok' | 'error'>('idle');
	let syncMessage = $state('');

	async function handleSync() {
		syncState = 'loading';
		syncMessage = '';
		const result = await translations.loadFromServer();
		if (result.ok) {
			syncState = 'ok';
			syncMessage = 'Loaded from sigma-frontend';
		} else {
			syncState = 'error';
			syncMessage = result.error ?? 'Failed to load';
		}
		setTimeout(() => (syncState = 'idle'), 3000);
	}

	async function handleSave() {
		syncState = 'saving';
		syncMessage = '';
		const result = await translations.saveToServer();
		if (result.ok) {
			syncState = 'ok';
			syncMessage = 'Saved to sigma-frontend';
		} else {
			syncState = 'error';
			syncMessage = result.error ?? 'Failed to save';
		}
		setTimeout(() => (syncState = 'idle'), 3000);
	}
</script>

<div class="flex h-screen flex-col overflow-hidden bg-background">
	<!-- Top bar -->
	<header class="flex items-center justify-between border-b border-border bg-card px-4 py-2.5">
		<div class="flex items-center gap-3">
			<h1 class="text-sm font-medium text-foreground">i18n Manager</h1>
			{#if translations.isLoaded}
				<div class="flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 py-1">
					<FolderOpen class="size-3 text-muted-foreground" />
					<span class="text-xs font-medium text-foreground">{translations.projectName ?? 'unknown'}</span>
					<span class="text-xs text-muted-foreground">·</span>
					<span class="text-xs text-muted-foreground">{translations.stats.totalKeys} keys</span>
				</div>
				{#if translations.projectPath}
					<span class="hidden max-w-72 truncate text-xs text-muted-foreground xl:block" title={translations.projectPath}>
						{translations.projectPath}
					</span>
				{/if}
			{/if}
			{#if syncState === 'ok'}
				<span class="flex items-center gap-1 text-xs text-emerald-500">
					<CheckCircle class="size-3.5" />
					{syncMessage}
				</span>
			{:else if syncState === 'error'}
				<span class="flex items-center gap-1 text-xs text-red-400">
					<AlertCircle class="size-3.5" />
					{syncMessage}
				</span>
			{/if}
		</div>
		<div class="flex items-center gap-2">
			<!-- Sync from sigma-frontend -->
			<button
				onclick={handleSync}
				disabled={syncState === 'loading' || syncState === 'saving'}
				class="flex items-center gap-1.5 rounded border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors disabled:opacity-50"
			>
				<RefreshCw class="size-3.5 {syncState === 'loading' ? 'animate-spin' : ''}" />
				{syncState === 'loading' ? 'Loading...' : 'Sync from Project'}
			</button>

			{#if translations.isLoaded}
				<!-- Save to sigma-frontend — opens preview first -->
				<button
					onclick={() => (showChangesPreview = true)}
					disabled={syncState === 'loading' || syncState === 'saving'}
					class="relative flex items-center gap-1.5 rounded border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400 hover:bg-emerald-500/20 transition-colors disabled:opacity-50"
				>
					<Save class="size-3.5" />
					{syncState === 'saving' ? 'Saving...' : 'Save to Project'}
					{#if translations.changes.length > 0}
						<span class="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-black">
							{translations.changes.length}
						</span>
					{/if}
				</button>
			{/if}

			<div class="h-4 w-px bg-border"></div>

			{#if !translations.isLoaded}
				<button
					onclick={() => translations.loadSample()}
					class="flex items-center gap-1.5 rounded border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
				>
					<Database class="size-3.5" />
					Sample Data
				</button>
			{/if}
			<button
				onclick={() => (showImport = true)}
				class="flex items-center gap-1.5 rounded border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
			>
				<Upload class="size-3.5" />
				Import
			</button>
			{#if translations.isLoaded}
				<button
					onclick={() => (showExport = true)}
					class="flex items-center gap-1.5 rounded bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
				>
					<Download class="size-3.5" />
					Export
				</button>
			{/if}
		</div>
	</header>

	<!-- Main content -->
	<div class="flex flex-1 overflow-hidden">
		<Sidebar />

		<main class="flex-1 overflow-hidden">
			{#if !translations.isLoaded}
				<div class="flex h-full flex-col items-center justify-center gap-4 text-center">
					<div class="rounded-full bg-primary/10 p-4">
						<Upload class="size-8 text-primary" />
					</div>
					<div>
						<h2 class="text-base font-medium text-foreground">No translations loaded</h2>
						<p class="mt-1 text-sm text-muted-foreground">
							Sync from sigma-frontend project or import JSON files manually.
						</p>
					</div>
					<div class="flex gap-2">
						<button
							onclick={handleSync}
							disabled={syncState === 'loading'}
							class="flex items-center gap-2 rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
						>
							<RefreshCw class="size-4 {syncState === 'loading' ? 'animate-spin' : ''}" />
							{syncState === 'loading' ? 'Loading...' : 'Sync from sigma-frontend'}
						</button>
						<button
							onclick={() => translations.loadSample()}
							class="rounded border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
						>
							Load Sample Data
						</button>
						<button
							onclick={() => (showImport = true)}
							class="flex items-center gap-2 rounded border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
						>
							<Upload class="size-4" />
							Import JSON
						</button>
					</div>
					{#if syncState === 'error'}
						<p class="text-xs text-red-400">{syncMessage}</p>
					{/if}
				</div>
			{:else if translations.selectedView === 'dashboard'}
				<div class="h-full overflow-y-auto">
					<DashboardView />
				</div>
			{:else if translations.selectedView === 'editor'}
				<EditorView />
			{:else if translations.selectedView === 'missing'}
				<MissingView />
			{/if}
		</main>
	</div>
</div>

{#if showImport}
	<ImportDialog onClose={() => (showImport = false)} />
{/if}

{#if showExport}
	<ExportDialog onClose={() => (showExport = false)} />
{/if}

{#if showChangesPreview}
	<ChangesPreviewDialog
		onClose={() => (showChangesPreview = false)}
		onConfirm={async () => {
			showChangesPreview = false;
			await handleSave();
		}}
	/>
{/if}
