<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatDistanceKm } from '$lib/domain/pace';
	import type { MemberAccentKey } from '$lib/domain/types';
	import { pacemateStore } from '$lib/storage/pacemate-store.svelte';
	import { ChevronRight } from 'lucide-svelte';

	let crossing = $derived(pacemateStore.crossing);
	let rhythm = $derived(pacemateStore.rhythm);
	let sportConfig = $derived(pacemateStore.sportConfig);

	function barBg(accent: MemberAccentKey): string {
		if (accent === 'a') return 'bg-member-a';
		if (accent === 'b') return 'bg-member-b';
		if (accent === 'c') return 'bg-member-c';
		return 'bg-member-d';
	}
</script>

<a
	href={resolve('/goals')}
	class="block rounded-[20px] border border-border-subtle bg-surface p-4 transition-colors hover:border-brand/40 focus-visible:outline-2 focus-visible:outline-brand"
	class:animate-crossing-ripple={pacemateStore.justLoggedPulse}
>
	<div class="flex items-start justify-between gap-3">
		<div>
			<p class="text-[11px] font-semibold tracking-[0.04em] text-ink-muted uppercase">
				Shared Crossing · {sportConfig.rhythmName} {rhythm.streakWeeks}w
			</p>
			<h2 class="mt-0.5 font-serif text-[22px] leading-[28px] font-semibold tracking-[-0.015em] text-ink-primary">
				{crossing.activeMilestone.title}
			</h2>
		</div>
		<div class="flex shrink-0 items-center gap-1 pt-1 text-[13px] font-medium text-brand">
			<span class="font-mono tabular-nums">
				{formatDistanceKm(crossing.totalMeters, 1)} / {formatDistanceKm(crossing.activeMilestone.targetMeters, 0)}
			</span>
			<ChevronRight size={16} strokeWidth={1.75} />
		</div>
	</div>

	<!-- Multi-member proportional progress bar -->
	<div class="relative mt-3.5 h-3 w-full overflow-hidden rounded-full bg-subtle">
		<div class="flex h-full w-full">
			{#each crossing.contributions as contrib (contrib.userId)}
				<div
					class="h-full transition-all duration-500 ease-out {barBg(contrib.accentKey)}"
					style="width: {contrib.percentOfTarget}%"
				></div>
			{/each}
		</div>
	</div>

	<div class="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-ink-secondary">
		<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
			{#each crossing.contributions as contrib (contrib.userId)}
				<span class="inline-flex items-center gap-1.5">
					<span class="h-2 w-2 rounded-full {barBg(contrib.accentKey)}"></span>
					<span>{contrib.displayName}</span>
					<span class="font-mono tabular-nums text-ink-primary">
						{formatDistanceKm(contrib.meters, 1)}
					</span>
				</span>
			{/each}
		</div>
		<span class="font-mono text-[11px] tabular-nums text-ink-muted">
			{crossing.percentComplete}%
		</span>
	</div>
</a>
