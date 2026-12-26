<script lang="ts">
	import WeatherIcon from '$lib/components/ui/WeatherIcon.svelte';
	import { formatLocalClock, formatRelativeTime } from '$lib/domain/pace';
	import { laneStore } from '$lib/storage/lane-store.svelte';
	import { Waves } from 'lucide-svelte';

	let expandedSwimmerId = $state<string | null>(null);

	let swimmerA = $derived(laneStore.membersList[0]);
	let swimmerB = $derived(laneStore.membersList[1]);

	function toggleRecency(id: string) {
		expandedSwimmerId = expandedSwimmerId === id ? null : id;
	}

	function lastSwamLabel(userId: string): string {
		const last = laneStore.lastSwimFor(userId);
		if (!last) return 'No swims logged yet';
		return `Swam ${formatRelativeTime(last.swamAt, laneStore.now)}`;
	}
</script>

{#if swimmerA && swimmerB}
	<section
		class="rounded-[20px] border border-border-subtle bg-surface p-4"
		aria-label="Dual-location lane status"
	>
		<div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
			<!-- Swimmer A (Germany) -->
			<button
				type="button"
				onclick={() => toggleRecency(swimmerA.id)}
				class="group flex min-h-[48px] flex-col items-start rounded-[14px] px-2 py-1.5 text-left transition-colors hover:bg-subtle/60 focus-visible:outline-2 focus-visible:outline-pool"
			>
				<div class="flex items-center gap-1.5">
					<span class="h-2.5 w-2.5 shrink-0 rounded-full bg-swimmer-a"></span>
					<span class="text-[14px] font-semibold text-ink-primary">
						{swimmerA.displayName}
					</span>
					{#if laneStore.activeUserId === swimmerA.id}
						<span class="rounded-full bg-pool-soft px-1.5 py-0.5 text-[10px] font-semibold text-pool">
							You
						</span>
					{/if}
				</div>
				<div class="mt-1 flex items-center gap-1.5 text-[13px] text-ink-secondary">
					<span>{swimmerA.homeCity}</span>
					<span class="text-ink-muted">·</span>
					<span class="font-mono text-[12px] tabular-nums text-ink-primary">
						{formatLocalClock(laneStore.now, swimmerA.timezone)}
					</span>
				</div>
				<div class="mt-1 inline-flex items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[12px] font-medium text-ink-secondary">
					<WeatherIcon code={swimmerA.currentWeather.weatherCode} size={13} />
					<span class="font-mono tabular-nums">{swimmerA.currentWeather.airTempC}°C</span>
				</div>
			</button>

			<!-- Center dashed lane line -->
			<div class="flex flex-col items-center gap-1 px-1 text-ink-muted" aria-hidden="true">
				<div class="flex items-center gap-1">
					<span class="h-[1.5px] w-3 border-t border-dashed border-border-subtle"></span>
					<div class="flex h-7 w-7 items-center justify-center rounded-full bg-pool-soft text-pool">
						<Waves size={14} strokeWidth={1.75} />
					</div>
					<span class="h-[1.5px] w-3 border-t border-dashed border-border-subtle"></span>
				</div>
				<span class="font-mono text-[10px] tracking-wide text-ink-muted">+1h</span>
			</div>

			<!-- Swimmer B (Cyprus) -->
			<button
				type="button"
				onclick={() => toggleRecency(swimmerB.id)}
				class="group flex min-h-[48px] flex-col items-end rounded-[14px] px-2 py-1.5 text-right transition-colors hover:bg-subtle/60 focus-visible:outline-2 focus-visible:outline-pool"
			>
				<div class="flex items-center gap-1.5">
					{#if laneStore.activeUserId === swimmerB.id}
						<span class="rounded-full bg-buoy-soft px-1.5 py-0.5 text-[10px] font-semibold text-buoy">
							You
						</span>
					{/if}
					<span class="text-[14px] font-semibold text-ink-primary">
						{swimmerB.displayName}
					</span>
					<span class="h-2.5 w-2.5 shrink-0 rounded-full bg-swimmer-b"></span>
				</div>
				<div class="mt-1 flex items-center gap-1.5 text-[13px] text-ink-secondary">
					<span class="font-mono text-[12px] tabular-nums text-ink-primary">
						{formatLocalClock(laneStore.now, swimmerB.timezone)}
					</span>
					<span class="text-ink-muted">·</span>
					<span>{swimmerB.homeCity}</span>
				</div>
				<div class="mt-1 inline-flex items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[12px] font-medium text-ink-secondary">
					<span class="font-mono tabular-nums">{swimmerB.currentWeather.airTempC}°C</span>
					<WeatherIcon code={swimmerB.currentWeather.weatherCode} size={13} />
				</div>
			</button>
		</div>

		{#if expandedSwimmerId}
			{@const target = laneStore.lane.members[expandedSwimmerId]}
			{#if target}
				<div class="mt-3 flex items-center justify-between border-t border-border-subtle pt-2.5 text-[12px] text-ink-secondary">
					<span>
						<strong class="font-semibold text-ink-primary">{target.displayName}:</strong>
						{lastSwamLabel(target.id)}
					</span>
					<button
						type="button"
						onclick={() => (expandedSwimmerId = null)}
						class="text-[12px] font-medium text-pool hover:underline"
					>
						Hide
					</button>
				</div>
			{/if}
		{/if}
	</section>
{/if}
