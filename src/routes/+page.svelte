<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import Sidebar from '$lib/components/Sidebar.svelte';
	import DashboardView from '$lib/components/DashboardView.svelte';
	import EditorView from '$lib/components/EditorView.svelte';
	import MissingView from '$lib/components/MissingView.svelte';
	import ImportDialog from '$lib/components/ImportDialog.svelte';
	import ExportDialog from '$lib/components/ExportDialog.svelte';
	import { Upload, Download, Database } from 'lucide-svelte';

	let showImport = $state(false);
	let showExport = $state(false);
</script>

<div class="flex h-screen flex-col overflow-hidden bg-background">
	<!-- Top bar -->
	<header class="flex items-center justify-between border-b border-border bg-card px-4 py-2.5">
		<div class="flex items-center gap-3">
			<h1 class="text-sm font-medium text-foreground">Sigma i18n Manager</h1>
			{#if translations.isLoaded}
				<span class="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-500">
					{translations.stats.totalKeys} keys loaded
				</span>
			{/if}
		</div>
		<div class="flex items-center gap-2">
			{#if !translations.isLoaded}
				<button
					onclick={() => translations.loadSample()}
					class="flex items-center gap-1.5 rounded border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
				>
					<Database class="size-3.5" />
					Load Sample Data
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
							Import your JSON files or load sample data to get started.
						</p>
					</div>
					<div class="flex gap-2">
						<button
							onclick={() => translations.loadSample()}
							class="rounded border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
						>
							Load Sample Data
						</button>
						<button
							onclick={() => (showImport = true)}
							class="flex items-center gap-2 rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
						>
							<Upload class="size-4" />
							Import JSON Files
						</button>
					</div>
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
