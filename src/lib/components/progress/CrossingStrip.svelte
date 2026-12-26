<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatDistanceKm } from '$lib/domain/pace';
	import { laneStore } from '$lib/storage/lane-store.svelte';
	import { ChevronRight } from 'lucide-svelte';

	let crossing = $derived(laneStore.crossing);
	let wave = $derived(laneStore.wave);
	let contribA = $derived(crossing.contributions[0]);
	let contribB = $derived(crossing.contributions[1]);
</script>

<a
	href={resolve('/goals')}
	class="block rounded-[20px] border border-border-subtle bg-surface p-4 transition-colors hover:border-pool/40 focus-visible:outline-2 focus-visible:outline-pool"
	class:animate-crossing-ripple={laneStore.justLoggedPulse}
>
	<div class="flex items-start justify-between gap-3">
		<div>
			<p class="text-[11px] font-semibold tracking-[0.04em] text-ink-muted uppercase">
				Shared Crossing · Wave {wave.streakWeeks}w
			</p>
			<h2 class="mt-0.5 font-serif text-[22px] leading-[28px] font-semibold tracking-[-0.015em] text-ink-primary">
				{crossing.activeMilestone.title}
			</h2>
		</div>
		<div class="flex items-center gap-1 pt-1 text-[13px] font-medium text-pool">
			<span class="font-mono tabular-nums">
				{formatDistanceKm(crossing.totalMeters, 1)} / {formatDistanceKm(crossing.activeMilestone.targetMeters, 0)}
			</span>
			<ChevronRight size={16} strokeWidth={1.75} />
		</div>
	</div>

	<!-- Swimming-lane two-tone progress track with buoy -->
	<div class="relative mt-3.5 h-3 w-full overflow-hidden rounded-full bg-subtle">
		<div class="flex h-full w-full">
			{#if contribA}
				<div
					class="h-full bg-swimmer-a transition-all duration-500 ease-out"
					style="width: {contribA.percentOfTarget}%"
				></div>
			{/if}
			{#if contribB}
				<div
					class="h-full bg-swimmer-b transition-all duration-500 ease-out"
					style="width: {contribB.percentOfTarget}%"
				></div>
			{/if}
		</div>
	</div>

	<div class="mt-2.5 flex items-center justify-between text-[12px] text-ink-secondary">
		<div class="flex items-center gap-3">
			{#if contribA}
				<span class="inline-flex items-center gap-1.5">
					<span class="h-2 w-2 rounded-full bg-swimmer-a"></span>
					<span>{contribA.displayName}</span>
					<span class="font-mono tabular-nums text-ink-primary">
						{formatDistanceKm(contribA.meters, 1)}
					</span>
				</span>
			{/if}
			{#if contribB}
				<span class="inline-flex items-center gap-1.5">
					<span class="h-2 w-2 rounded-full bg-swimmer-b"></span>
					<span>{contribB.displayName}</span>
					<span class="font-mono tabular-nums text-ink-primary">
						{formatDistanceKm(contribB.meters, 1)}
					</span>
				</span>
			{/if}
		</div>
		<span class="font-mono text-[11px] tabular-nums text-ink-muted">
			{crossing.percentComplete}%
		</span>
	</div>
</a>
