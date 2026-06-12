<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { translations } from '$lib/stores/translations.svelte';
	import { theme } from '$lib/stores/theme.svelte';
	import Sidebar from '$lib/components/Sidebar.svelte';
	import ImportDialog from '$lib/components/ImportDialog.svelte';
	import ExportDialog from '$lib/components/ExportDialog.svelte';
	import ChangesPreviewDialog from '$lib/components/ChangesPreviewDialog.svelte';
	import { Button } from '$lib/components/ui/button';
	import { cn } from '$lib/utils';
	import {
		RefreshCw, Save, Upload, Download, Database,
		Loader2, CheckCircle, AlertCircle, FolderOpen, Sun, Moon
	} from 'lucide-svelte';

	let { children } = $props();

	let showImport = $state(false);
	let showExport = $state(false);
	let showChangesPreview = $state(false);
	let syncState = $state<'idle' | 'loading' | 'saving' | 'ok' | 'error'>('idle');
	let syncMessage = $state('');

	const isBusy = $derived(syncState === 'loading' || syncState === 'saving');
	const isApiRoute = $derived(page.url.pathname.startsWith('/api'));

	onMount(() => {
		theme.init();
		if (!isApiRoute) translations.loadFromLocalStorage();
	});

	async function handleSync() {
		syncState = 'loading';
		syncMessage = '';
		const result = await translations.loadFromServer();
		syncState = result.ok ? 'ok' : 'error';
		syncMessage = result.ok ? 'Loaded from project' : (result.error ?? 'Failed to load');
		setTimeout(() => (syncState = 'idle'), 3000);
	}

	async function handleSave() {
		syncState = 'saving';
		syncMessage = '';
		const result = await translations.saveToServer();
		syncState = result.ok ? 'ok' : 'error';
		syncMessage = result.ok ? 'Saved to project' : (result.error ?? 'Failed to save');
		setTimeout(() => (syncState = 'idle'), 3000);
	}
</script>

{#if isApiRoute}
	{@render children()}
{:else}
	<div class={cn('flex h-screen flex-col overflow-hidden bg-background text-foreground')}>
		<!-- Header -->
		<header class="flex h-12 shrink-0 items-center justify-between border-b border-border bg-card px-4">
			<div class="flex items-center gap-3">
				{#if translations.isLoaded}
					<div class="flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-1">
						<FolderOpen class="size-3 text-brand" />
						<span class="text-xs font-semibold text-foreground">{translations.projectName ?? 'unknown'}</span>
						<span class="text-xs text-muted-foreground">·</span>
						<span class="text-xs text-muted-foreground">{translations.stats.totalKeys} keys</span>
					</div>
					{#if translations.projectPath}
						<span class="hidden max-w-64 truncate text-xs text-muted-foreground xl:block" title={translations.projectPath}>
							{translations.projectPath}
						</span>
					{/if}
				{:else}
					<span class="text-xs text-muted-foreground">No project loaded</span>
				{/if}

				{#if syncState === 'ok'}
					<span class="flex items-center gap-1 text-xs text-success">
						<CheckCircle class="size-3.5" />
						{syncMessage}
					</span>
				{:else if syncState === 'error'}
					<span class="flex items-center gap-1 text-xs text-danger">
						<AlertCircle class="size-3.5" />
						{syncMessage}
					</span>
				{/if}
			</div>

			<div class="flex items-center gap-2">
				<Button variant="outline" size="sm" onclick={handleSync} disabled={isBusy}>
					{#if syncState === 'loading'}
						<Loader2 class="size-3.5 animate-spin" />
						Loading...
					{:else}
						<RefreshCw class="size-3.5" />
						Sync from Project
					{/if}
				</Button>

				{#if translations.isLoaded}
					<div class="relative">
						<Button variant="brand" size="sm" onclick={() => (showChangesPreview = true)} disabled={isBusy}>
							{#if syncState === 'saving'}
								<Loader2 class="size-3.5 animate-spin" />
								Saving...
							{:else}
								<Save class="size-3.5" />
								Save to Project
							{/if}
						</Button>
						{#if translations.changes.length > 0}
							<span class="pointer-events-none absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-warning text-xs font-bold text-black leading-none">
								{translations.changes.length}
							</span>
						{/if}
					</div>
				{/if}

				<div class="h-4 w-px bg-border"></div>

				{#if !translations.isLoaded}
					<Button variant="ghost" size="sm" onclick={() => translations.loadSample()}>
						<Database class="size-3.5" />
						Sample
					</Button>
				{/if}

				<Button variant="outline" size="sm" onclick={() => (showImport = true)}>
					<Upload class="size-3.5" />
					Import
				</Button>

				{#if translations.isLoaded}
					<Button variant="default" size="sm" onclick={() => (showExport = true)}>
						<Download class="size-3.5" />
						Export
					</Button>
				{/if}

				<div class="h-4 w-px bg-border"></div>

				<!-- Theme toggle -->
				<button
					onclick={theme.toggle}
					title={theme.dark ? 'Switch to light mode' : 'Switch to dark mode'}
					class="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
				>
					{#if theme.dark}
						<Sun class="size-4" />
					{:else}
						<Moon class="size-4" />
					{/if}
				</button>
			</div>
		</header>

		<!-- Body -->
		<div class="flex flex-1 overflow-hidden">
			<Sidebar />

			<main class="flex flex-1 flex-col overflow-hidden">
				{#if !translations.isLoaded}
					<div class="flex h-full flex-col items-center justify-center gap-6 p-8 text-center">
						<div class="flex size-16 items-center justify-center rounded-2xl bg-brand/10">
							<FolderOpen class="size-8 text-brand" />
						</div>
						<div class="space-y-1">
							<h2 class="text-lg font-semibold text-foreground">No translations loaded</h2>
							<p class="max-w-sm text-sm text-muted-foreground">
								Sync from your sigma-frontend project to start managing translation keys.
							</p>
						</div>
						<div class="flex flex-wrap justify-center gap-2">
							<Button onclick={handleSync} disabled={syncState === 'loading'}>
								{#if syncState === 'loading'}
									<Loader2 class="size-4 animate-spin" />
									Loading...
								{:else}
									<RefreshCw class="size-4" />
									Sync from sigma-frontend
								{/if}
							</Button>
							<Button variant="outline" onclick={() => translations.loadSample()}>
								<Database class="size-4" />
								Load Sample Data
							</Button>
							<Button variant="outline" onclick={() => (showImport = true)}>
								<Upload class="size-4" />
								Import JSON
							</Button>
						</div>
						{#if syncState === 'error'}
							<p class="rounded-lg bg-danger/10 px-4 py-2 text-xs text-danger">{syncMessage}</p>
						{/if}
					</div>
				{:else}
					{@render children()}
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
{/if}
