<script lang="ts">
	import DualLocationHeader from '$lib/components/lane/DualLocationHeader.svelte';
	import SplashBar from '$lib/components/lane/SplashBar.svelte';
	import SwimPostcard from '$lib/components/lane/SwimPostcard.svelte';
	import CrossingStrip from '$lib/components/progress/CrossingStrip.svelte';
	import SportIcon from '$lib/components/ui/SportIcon.svelte';
	import { pacemateStore } from '$lib/storage/pacemate-store.svelte';
	import { Plus } from 'lucide-svelte';

	let sportConfig = $derived(pacemateStore.sportConfig);
</script>

<div class="space-y-4">
	<DualLocationHeader />

	<CrossingStrip />

	<SplashBar />

	<section aria-label={sportConfig.feedTitle} class="space-y-3 pt-1">
		<div class="flex items-center justify-between px-0.5">
			<h1 class="text-[13px] font-semibold tracking-[0.04em] text-ink-muted uppercase">
				{sportConfig.feedTitle}
			</h1>
			<span class="font-mono text-[12px] tabular-nums text-ink-muted">
				{pacemateStore.sortedSessions.length} logged
			</span>
		</div>

		{#if pacemateStore.sortedSessions.length === 0}
			<div class="rounded-[20px] border border-border-subtle bg-surface px-6 py-10 text-center">
				<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
					<SportIcon sport={pacemateStore.activeSport} size={22} strokeWidth={1.75} />
				</div>
				<p class="mt-3 text-[15px] text-ink-secondary">
					{sportConfig.emptyFeedCopy}
				</p>
				<button
					type="button"
					onclick={() => (pacemateStore.quickLogOpen = true)}
					class="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] bg-brand px-4 text-[14px] font-semibold text-white hover:bg-brand-hover"
				>
					<Plus size={16} strokeWidth={2} />
					<span>{sportConfig.actionTitle}</span>
				</button>
			</div>
		{:else}
			<div class="space-y-3">
				{#each pacemateStore.sortedSessions as session (session.id)}
					<SwimPostcard {session} />
				{/each}
			</div>
		{/if}
	</section>
</div>
