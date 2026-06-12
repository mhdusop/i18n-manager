<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import { Upload, X, FolderOpen } from 'lucide-svelte';

	let { onClose }: { onClose: () => void } = $props();

	let idText = $state('');
	let enText = $state('');
	let error = $state('');

	function handleImport() {
		error = '';
		try {
			const idJson = idText.trim() ? JSON.parse(idText) : {};
			const enJson = enText.trim() ? JSON.parse(enText) : {};
			translations.load(idJson, enJson);
			onClose();
		} catch {
			error = 'Invalid JSON — please check the format.';
		}
	}

	function handleFileUpload(lang: 'id' | 'en', e: Event) {
		const file = (e.target as HTMLInputElement).files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = (ev) => {
			const text = ev.target?.result as string;
			if (lang === 'id') idText = text;
			else enText = text;
		};
		reader.readAsText(file);
	}
</script>

<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
	<div class="w-full max-w-2xl rounded-xl border border-border bg-card p-6 shadow-xl">
		<div class="mb-5 flex items-center justify-between">
			<div>
				<h2 class="text-base font-semibold text-foreground">Import Translation Files</h2>
				<p class="text-sm text-muted-foreground">Paste JSON or upload .json files</p>
			</div>
			<button onclick={onClose} class="text-muted-foreground hover:text-foreground">
				<X class="size-5" />
			</button>
		</div>

		<div class="grid grid-cols-2 gap-4">
			{#each [{ lang: 'id', label: 'Indonesian (id.json)', text: idText, set: (v: string) => idText = v }, { lang: 'en', label: 'English (en.json)', text: enText, set: (v: string) => enText = v }] as col}
				<div>
					<div class="mb-1.5 flex items-center justify-between">
						<label class="text-sm font-medium text-foreground">{col.label}</label>
						<label class="flex cursor-pointer items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
							<FolderOpen class="size-3.5" />
							Browse
							<input type="file" accept=".json" class="hidden" onchange={(e) => handleFileUpload(col.lang as 'id' | 'en', e)} />
						</label>
					</div>
					<textarea
						rows={10}
						placeholder={'{"key": "value"}'}
						value={col.text}
						oninput={(e) => col.set((e.target as HTMLTextAreaElement).value)}
						class="w-full rounded border border-border bg-secondary px-3 py-2 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
					></textarea>
				</div>
			{/each}
		</div>

		{#if error}
			<p class="mt-2 text-sm text-red-400">{error}</p>
		{/if}

		<div class="mt-4 flex justify-end gap-2">
			<button
				onclick={onClose}
				class="rounded border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-accent transition-colors"
			>
				Cancel
			</button>
			<button
				onclick={handleImport}
				class="flex items-center gap-2 rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
			>
				<Upload class="size-4" />
				Import
			</button>
		</div>
	</div>
</div>
