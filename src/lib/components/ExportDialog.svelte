<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import { Button } from '$lib/components/ui/button';
	import * as Dialog from '$lib/components/ui/dialog';
	import { cn } from '$lib/utils';
	import { Download, Copy, Check } from 'lucide-svelte';

	let { onClose }: { onClose: () => void } = $props();

	let activeLang = $state<'id' | 'en'>('id');
	let copied = $state(false);
	let open = $state(true);

	const output = $derived(translations.exportJson(activeLang));

	function handleClose() {
		open = false;
		onClose();
	}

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

<Dialog.Root {open} onOpenChange={(v: string) => !v && handleClose()}>
	<Dialog.Content class="max-w-xl">
		<Dialog.Header>
			<Dialog.Title>Export Translations</Dialog.Title>
			<Dialog.Description>Download or copy translation files</Dialog.Description>
		</Dialog.Header>

		<div class="flex overflow-hidden rounded-md border border-border">
			{#each (['id', 'en'] as const) as lang}
				<button
					onclick={() => (activeLang = lang)}
					class={cn(
						'flex-1 py-2 text-sm font-medium transition-colors',
						activeLang === lang
							? 'bg-brand text-white'
							: 'text-muted-foreground hover:bg-accent'
					)}
				>
					{lang === 'id' ? 'Indonesian (id.json)' : 'English (en.json)'}
				</button>
			{/each}
		</div>

		<textarea
			readonly
			rows={14}
			value={output}
			class="w-full resize-none rounded-md border border-border bg-muted/30 px-3 py-2 font-mono text-xs text-foreground focus:outline-none"
		></textarea>

		<Dialog.Footer>
			<Button variant="outline" onclick={copyToClipboard}>
				{#if copied}
					<Check class="size-4 text-success" />
					Copied!
				{:else}
					<Copy class="size-4" />
					Copy
				{/if}
			</Button>
			<Button onclick={downloadJson}>
				<Download class="size-4" />
				Download {activeLang}.json
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
