<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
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
		Loader2, CheckCircle, AlertCircle, FolderOpen,
		Sun, Moon, Menu, X
	} from 'lucide-svelte';

	let { children } = $props();

	let showImport = $state(false);
	let showExport = $state(false);
	let showChangesPreview = $state(false);
	let sidebarOpen = $state(false);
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
		syncMessage = result.ok ? 'Loaded' : (result.error ?? 'Failed');
		setTimeout(() => (syncState = 'idle'), 3000);
	}

	async function handleSave() {
		syncState = 'saving';
		syncMessage = '';
		const result = await translations.saveToServer();
		syncState = result.ok ? 'ok' : 'error';
		syncMessage = result.ok ? 'Saved' : (result.error ?? 'Failed');
		setTimeout(() => (syncState = 'idle'), 3000);
	}
</script>

{#if isApiRoute}
	{@render children()}
{:else}
	<div class="flex h-dvh flex-col overflow-hidden bg-background text-foreground">

		<!-- ── Header ─────────────────────────────────────────────── -->
		<header class="flex h-12 shrink-0 items-center gap-2 border-b border-border bg-card px-3 md:px-4">

			<!-- Left: hamburger (mobile) + project chip -->
			<div class="flex min-w-0 flex-1 items-center gap-2">
				<!-- Hamburger (mobile only) -->
				<button
					onclick={() => (sidebarOpen = !sidebarOpen)}
					class="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground lg:hidden"
				>
					<Menu class="size-4" />
				</button>

				{#if translations.isLoaded}
					<div class="flex min-w-0 items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-1">
						<FolderOpen class="size-3 shrink-0 text-brand" />
						<span class="truncate text-xs font-semibold text-foreground">{translations.projectName ?? 'unknown'}</span>
						<span class="hidden text-xs text-muted-foreground sm:inline">·</span>
						<span class="hidden text-xs text-muted-foreground sm:inline">{translations.stats.totalKeys} keys</span>
					</div>
				{:else}
					<span class="text-xs text-muted-foreground">No project loaded</span>
				{/if}

				<!-- Status message (md+) -->
				{#if syncState === 'ok'}
					<span class="hidden items-center gap-1 text-xs text-success md:flex">
						<CheckCircle class="size-3.5" />{syncMessage}
					</span>
				{:else if syncState === 'error'}
					<span class="hidden items-center gap-1 text-xs text-danger md:flex">
						<AlertCircle class="size-3.5" />{syncMessage}
					</span>
				{/if}
			</div>

			<!-- Right: action buttons -->
			<div class="flex shrink-0 items-center gap-1.5">
				<!-- Sync -->
				<Button variant="outline" size="sm" onclick={handleSync} disabled={isBusy}
					class="hidden sm:flex">
					{#if syncState === 'loading'}
						<Loader2 class="size-3.5 animate-spin" />
						<span class="hidden md:inline">Loading...</span>
					{:else}
						<RefreshCw class="size-3.5" />
						<span class="hidden md:inline">Sync</span>
					{/if}
				</Button>
				<!-- Sync icon-only (xs) -->
				<button onclick={handleSync} disabled={isBusy}
					class="flex size-8 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-50 sm:hidden">
					{#if syncState === 'loading'}
						<Loader2 class="size-3.5 animate-spin" />
					{:else}
						<RefreshCw class="size-3.5" />
					{/if}
				</button>

				{#if translations.isLoaded}
					<!-- Save button -->
					<div class="relative">
						<Button variant="brand" size="sm" onclick={() => (showChangesPreview = true)} disabled={isBusy}
							class="hidden sm:flex">
							{#if syncState === 'saving'}
								<Loader2 class="size-3.5 animate-spin" />
								<span class="hidden md:inline">Saving...</span>
							{:else}
								<Save class="size-3.5" />
								<span class="hidden md:inline">Save</span>
							{/if}
						</Button>
						<!-- Save icon-only (xs) -->
						<button onclick={() => (showChangesPreview = true)} disabled={isBusy}
							class="flex size-8 items-center justify-center rounded-md bg-brand text-brand-foreground hover:bg-brand/90 disabled:opacity-50 sm:hidden">
							<Save class="size-3.5" />
						</button>
						{#if translations.changes.length > 0}
							<span class="pointer-events-none absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-warning text-xs font-bold text-black leading-none">
								{translations.changes.length}
							</span>
						{/if}
					</div>
				{/if}

				<div class="h-4 w-px bg-border"></div>

				{#if !translations.isLoaded}
					<button onclick={() => translations.loadSample()}
						class="hidden size-8 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground sm:flex"
						title="Load sample data">
						<Database class="size-3.5" />
					</button>
				{/if}

				<button onclick={() => (showImport = true)}
					class="flex size-8 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground"
					title="Import">
					<Upload class="size-3.5" />
				</button>

				{#if translations.isLoaded}
					<button onclick={() => (showExport = true)}
						class="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
						title="Export">
						<Download class="size-3.5" />
					</button>
				{/if}

				<div class="h-4 w-px bg-border"></div>

				<!-- Theme toggle -->
				<button onclick={theme.toggle}
					title={theme.dark ? 'Light mode' : 'Dark mode'}
					class="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
					{#if theme.dark}
						<Sun class="size-4" />
					{:else}
						<Moon class="size-4" />
					{/if}
				</button>
			</div>
		</header>

		<!-- ── Body ──────────────────────────────────────────────── -->
		<div class="relative flex flex-1 overflow-hidden">

			<!-- Mobile backdrop -->
			{#if sidebarOpen}
				<div
					class="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
					onclick={() => (sidebarOpen = false)}
					role="presentation"
				></div>
			{/if}

			<!-- Sidebar -->
			<div class={cn(
				'fixed inset-y-0 left-0 z-40 flex h-full w-60 shrink-0 flex-col transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0',
				sidebarOpen ? 'translate-x-0' : '-translate-x-full'
			)}>
				<Sidebar onNavigate={() => (sidebarOpen = false)} />
				<!-- Mobile close button overlay -->
				<button
					onclick={() => (sidebarOpen = false)}
					class="absolute right-2 top-3 flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground lg:hidden"
				>
					<X class="size-4" />
				</button>
			</div>

			<!-- Main content -->
			<main class="flex flex-1 flex-col overflow-hidden">
				{#if !translations.isLoaded}
					<div class="flex h-full flex-col items-center justify-center gap-5 p-6 text-center">
						<div class="flex size-14 items-center justify-center rounded-2xl bg-brand/10">
							<FolderOpen class="size-7 text-brand" />
						</div>
						<div class="space-y-1">
							<h2 class="text-base font-semibold text-foreground">No translations loaded</h2>
							<p class="max-w-xs text-sm text-muted-foreground">
								Sync from your sigma-frontend project to start.
							</p>
						</div>
						<div class="flex flex-col gap-2 sm:flex-row">
							<Button onclick={handleSync} disabled={syncState === 'loading'}>
								{#if syncState === 'loading'}
									<Loader2 class="size-4 animate-spin" />Loading...
								{:else}
									<RefreshCw class="size-4" />Sync from Project
								{/if}
							</Button>
							<Button variant="outline" onclick={() => translations.loadSample()}>
								<Database class="size-4" />Sample Data
							</Button>
							<Button variant="outline" onclick={() => (showImport = true)}>
								<Upload class="size-4" />Import JSON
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
			onConfirm={async () => { showChangesPreview = false; await handleSave(); }}
		/>
	{/if}
{/if}
