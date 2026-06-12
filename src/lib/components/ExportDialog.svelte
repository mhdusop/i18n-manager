<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import { Download, X, Copy, Check } from 'lucide-svelte';

	let { onClose }: { onClose: () => void } = $props();

	let activeLang = $state<'id' | 'en'>('id');
	let copied = $state(false);

	let output = $derived(translations.exportJson(activeLang));

	function downloadJson() {
		const blob = new Blob([output], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `${activeLang}.json`;
		a.click();
		URL.revokeObjectURL(url);
	}

	async function copyToClipboard() {
		await navigator.clipboard.writeText(output);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}
</script>

<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
	<div class="w-full max-w-xl rounded-xl border border-border bg-card p-6 shadow-xl">
		<div class="mb-4 flex items-center justify-between">
			<h2 class="text-base font-semibold text-foreground">Export Translations</h2>
			<button onclick={onClose} class="text-muted-foreground hover:text-foreground">
				<X class="size-5" />
			</button>
		</div>

		<div class="mb-3 flex rounded border border-border overflow-hidden">
			{#each ['id', 'en'] as lang}
				<button
					onclick={() => (activeLang = lang as 'id' | 'en')}
					class="flex-1 py-2 text-sm transition-colors {activeLang === lang ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'}"
				>
					{lang === 'id' ? 'Indonesian (id.json)' : 'English (en.json)'}
				</button>
			{/each}
		</div>

		<textarea
			readonly
			rows={14}
			value={output}
			class="w-full rounded border border-border bg-secondary px-3 py-2 font-mono text-xs text-foreground focus:outline-none resize-none"
		></textarea>

		<div class="mt-4 flex justify-end gap-2">
			<button
				onclick={copyToClipboard}
				class="flex items-center gap-2 rounded border border-border px-3 py-2 text-sm text-muted-foreground hover:bg-accent transition-colors"
			>
				{#if copied}
					<Check class="size-4 text-emerald-500" />
					Copied!
				{:else}
					<Copy class="size-4" />
					Copy
				{/if}
			</button>
			<button
				onclick={downloadJson}
				class="flex items-center gap-2 rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
			>
				<Download class="size-4" />
				Download
			</button>
		</div>
	</div>
</div>
