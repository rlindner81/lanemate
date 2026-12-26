<script lang="ts">
	import DualLocationHeader from '$lib/components/lane/DualLocationHeader.svelte';
	import SplashBar from '$lib/components/lane/SplashBar.svelte';
	import SwimPostcard from '$lib/components/lane/SwimPostcard.svelte';
	import CrossingStrip from '$lib/components/progress/CrossingStrip.svelte';
	import { laneStore } from '$lib/storage/lane-store.svelte';
	import { Plus, Waves } from 'lucide-svelte';
</script>

<div class="space-y-4">
	<DualLocationHeader />

	<CrossingStrip />

	<SplashBar />

	<section aria-label="Swim postcards feed" class="space-y-3 pt-1">
		<div class="flex items-center justify-between px-0.5">
			<h1 class="text-[13px] font-semibold tracking-[0.04em] text-ink-muted uppercase">
				Swim Postcards
			</h1>
			<span class="font-mono text-[12px] tabular-nums text-ink-muted">
				{laneStore.sortedSwims.length} logged
			</span>
		</div>

		{#if laneStore.sortedSwims.length === 0}
			<div class="rounded-[20px] border border-border-subtle bg-surface px-6 py-10 text-center">
				<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-pool-soft text-pool">
					<Waves size={22} strokeWidth={1.75} />
				</div>
				<p class="mt-3 text-[15px] text-ink-secondary">
					The lane is quiet. Log your first swim to get the water moving.
				</p>
				<button
					type="button"
					onclick={() => (laneStore.quickLogOpen = true)}
					class="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] bg-pool px-4 text-[14px] font-semibold text-white hover:bg-pool-hover"
				>
					<Plus size={16} strokeWidth={2} />
					<span>Log Swim</span>
				</button>
			</div>
		{:else}
			<div class="space-y-3">
				{#each laneStore.sortedSwims as swim (swim.id)}
					<SwimPostcard {swim} />
				{/each}
			</div>
		{/if}
	</section>
</div>
