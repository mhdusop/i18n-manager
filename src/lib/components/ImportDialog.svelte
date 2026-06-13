<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import { Button } from '$lib/components/ui/button';
	import * as Dialog from '$lib/components/ui/dialog';
	import { Upload, FolderOpen, AlertCircle } from 'lucide-svelte';

	let { onClose }: { onClose: () => void } = $props();

	let idText = $state('');
	let enText = $state('');
	let error = $state('');
	let open = $state(true);

	function handleClose() {
		open = false;
		onClose();
	}

	function handleImport() {
		error = '';
		try {
			const idJson = idText.trim() ? JSON.parse(idText) : {};
			const enJson = enText.trim() ? JSON.parse(enText) : {};
			translations.load(idJson, enJson);
			handleClose();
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

<Dialog.Root {open} onOpenChange={(v: string) => !v && handleClose()}>
	<Dialog.Content class="max-w-2xl">
		<Dialog.Header>
			<Dialog.Title>Import Translation Files</Dialog.Title>
			<Dialog.Description>Paste JSON content or upload .json files</Dialog.Description>
		</Dialog.Header>

		<div class="grid grid-cols-1 gap-4 py-2 sm:grid-cols-2">
			{#each ([
				{ lang: 'id' as const, label: 'Indonesian (id.json)', get text() { return idText; }, set(v: string) { idText = v; } },
				{ lang: 'en' as const, label: 'English (en.json)', get text() { return enText; }, set(v: string) { enText = v; } }
			]) as col}
				<div class="space-y-1.5">
					<div class="flex items-center justify-between">
						<span class="text-sm font-medium text-foreground">{col.label}</span>
						<label class="flex cursor-pointer items-center gap-1 text-xs text-brand hover:underline">
							<FolderOpen class="size-3.5" />
							Browse
							<input
								type="file"
								accept=".json"
								class="hidden"
								onchange={(e) => handleFileUpload(col.lang, e)}
							/>
						</label>
					</div>
					<textarea
						rows={10}
						placeholder={'{"key": "value"}'}
						value={col.text}
						oninput={(e) => col.set((e.target as HTMLTextAreaElement).value)}
						class="w-full resize-none rounded-md border border-border bg-muted/30 px-3 py-2 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
					></textarea>
				</div>
			{/each}
		</div>

		{#if error}
			<div class="flex items-center gap-2 rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger">
				<AlertCircle class="size-4 shrink-0" />
				{error}
			</div>
		{/if}

		<Dialog.Footer>
			<Button variant="outline" onclick={handleClose}>Cancel</Button>
			<Button onclick={handleImport}>
				<Upload class="size-4" />
				Import
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
