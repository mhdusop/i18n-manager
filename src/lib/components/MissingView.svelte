<script lang="ts">
	import { translations } from '$lib/stores/translations.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Badge } from '$lib/components/ui/badge';
	import { Card, CardContent } from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { CheckCircle, Pencil } from 'lucide-svelte';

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

<div class="flex h-full flex-col overflow-hidden">
	<!-- Header -->
	<div class="border-b border-border bg-card/30 px-6 py-4">
		<div class="flex items-center justify-between">
			<div>
				<h1 class="text-lg font-semibold text-foreground">Missing Translations</h1>
				<p class="mt-0.5 text-sm text-muted-foreground">
					{translations.missingKeys.length} key{translations.missingKeys.length !== 1 ? 's' : ''} need attention
				</p>
			</div>
			{#if translations.missingKeys.length > 0}
				<Badge variant="warning">{translations.missingKeys.length} missing</Badge>
			{/if}
		</div>
	</div>

	<!-- Content -->
	<div class="flex-1 overflow-y-auto p-6">
		{#if translations.missingKeys.length === 0}
			<div class="flex h-48 flex-col items-center justify-center gap-3 text-center">
				<div class="flex size-14 items-center justify-center rounded-full bg-success/10">
					<CheckCircle class="size-7 text-success" />
				</div>
				<div>
					<p class="font-semibold text-foreground">All translations complete!</p>
					<p class="mt-0.5 text-sm text-muted-foreground">Every key has values for all languages.</p>
				</div>
			</div>
		{:else}
			<div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
				{#each translations.missingKeys as entry}
					<Card class="border-warning/20">
						<CardContent class="p-4">
							<div class="mb-3 flex items-start justify-between gap-2">
								<span class="break-all font-mono text-xs text-brand">{entry.key}</span>
								{#if entry.status === 'partial'}
									<Badge variant="warning" class="shrink-0 text-xs">partial</Badge>
								{:else}
									<Badge variant="danger" class="shrink-0 text-xs">missing</Badge>
								{/if}
							</div>

							{#if editingKey === entry.key}
								<div class="space-y-2">
									{#each (['id', 'en'] as const) as lang}
										<div class="space-y-1">
											<span class="text-xs font-medium text-muted-foreground">
												{lang === 'id' ? 'Indonesian' : 'English'}
											</span>
											<Input
												bind:value={editValues[lang]}
												placeholder={lang === 'id' ? 'Nilai Indonesia...' : 'English value...'}
												class="h-8 text-sm"
											/>
										</div>
									{/each}
									<div class="flex gap-2 pt-1">
										<Button size="sm" class="flex-1" onclick={() => saveEdit(entry.key)}>
											Save
										</Button>
										<Button variant="outline" size="sm" onclick={() => (editingKey = null)}>
											Cancel
										</Button>
									</div>
								</div>
							{:else}
								<div class="space-y-1.5">
									{#each (['id', 'en'] as const) as lang}
										<div class="flex items-start gap-2">
											<span class="mt-0.5 w-6 shrink-0 text-xs font-bold uppercase text-muted-foreground">{lang}</span>
											{#if entry.values[lang]}
												<span class="text-sm text-foreground">{entry.values[lang]}</span>
											{:else}
												<span class="text-sm italic text-danger/70">missing</span>
											{/if}
										</div>
									{/each}
								</div>
								<Button
									variant="outline"
									size="sm"
									class="mt-3 w-full"
									onclick={() => startEdit(entry.key, entry.values)}
								>
									<Pencil class="size-3.5" />
									Edit Translation
								</Button>
							{/if}
						</CardContent>
					</Card>
				{/each}
			</div>
		{/if}
	</div>
</div>
