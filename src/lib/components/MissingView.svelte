<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import { CheckCircle, Wand2 } from 'lucide-svelte';

	const LANG_LABELS: Record<string, string> = { id: 'Indonesian', en: 'English' };

	let editingKey = $state<string | null>(null);
	let editValues = $state<Record<string, string>>({});

	function startEdit(key: string, values: Record<string, string>) {
		editingKey = key;
		editValues = { ...values };
	}

	function saveEdit(key: string) {
		for (const [lang, val] of Object.entries(editValues)) {
			translations.updateValue(key, lang as 'id' | 'en', val);
		}
		editingKey = null;
	}
</script>

<div class="flex h-full flex-col">
	<div class="border-b border-border px-6 py-4">
		<div class="flex items-center justify-between">
			<div>
				<h1 class="text-xl font-semibold text-foreground">Missing Translations</h1>
				<p class="text-sm text-muted-foreground">
					{translations.missingKeys.length} keys need attention
				</p>
			</div>
			{#if translations.missingKeys.length > 0}
				<button class="flex items-center gap-2 rounded border border-border px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
					<Wand2 class="size-4" />
					Auto-suggest All
				</button>
			{/if}
		</div>
	</div>

	<div class="flex-1 overflow-y-auto p-6">
		{#if translations.missingKeys.length === 0}
			<div class="flex h-48 flex-col items-center justify-center gap-3 text-center">
				<CheckCircle class="size-10 text-emerald-500" />
				<div>
					<p class="font-medium text-foreground">All translations complete!</p>
					<p class="text-sm text-muted-foreground">Every key has values for all languages.</p>
				</div>
			</div>
		{:else}
			<div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
				{#each translations.missingKeys as entry}
					<div class="rounded-lg border border-amber-500/20 bg-card p-4">
						<div class="mb-3">
							<span class="font-mono text-xs text-primary">{entry.key}</span>
						</div>

						{#if editingKey === entry.key}
							<div class="space-y-2">
								{#each ['id', 'en'] as lang}
									<div>
										<label class="mb-1 block text-xs text-muted-foreground">{LANG_LABELS[lang]}</label>
										<input
											type="text"
											bind:value={editValues[lang]}
											placeholder={lang === 'id' ? 'Nilai Indonesia...' : 'English value...'}
											class="w-full rounded border border-border bg-secondary px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
										/>
									</div>
								{/each}
								<div class="flex gap-2 pt-1">
									<button
										onclick={() => saveEdit(entry.key)}
										class="flex-1 rounded bg-primary py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
									>
										Save
									</button>
									<button
										onclick={() => (editingKey = null)}
										class="rounded border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent"
									>
										Cancel
									</button>
								</div>
							</div>
						{:else}
							<div class="space-y-1.5">
								{#each ['id', 'en'] as lang}
									<div class="flex items-start gap-2">
										<span class="mt-0.5 text-xs font-medium uppercase text-muted-foreground w-5 shrink-0">{lang}</span>
										{#if entry.values[lang as 'id' | 'en']}
											<span class="text-sm text-foreground">{entry.values[lang as 'id' | 'en']}</span>
										{:else}
											<span class="text-sm text-red-400 italic">missing</span>
										{/if}
									</div>
								{/each}
							</div>
							<button
								onclick={() => startEdit(entry.key, entry.values)}
								class="mt-3 w-full rounded border border-border py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
							>
								Edit
							</button>
						{/if}
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>
