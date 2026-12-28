<script lang="ts">
	import SportIcon from '$lib/components/ui/SportIcon.svelte';
	import WeatherIcon from '$lib/components/ui/WeatherIcon.svelte';
	import {
		formatLocalClock,
		formatRelativeTime,
		formatTimezoneOffsetDelta
	} from '$lib/domain/pace';
	import type { MemberAccentKey } from '$lib/domain/types';
	import { pacemateStore } from '$lib/storage/pacemate-store.svelte';

	let expandedMemberId = $state<string | null>(null);

	let members = $derived(pacemateStore.membersList);
	let sport = $derived(pacemateStore.activeSport);
	let sportConfig = $derived(pacemateStore.sportConfig);
	let isPair = $derived(members.length === 2);

	let pairTzDelta = $derived(
		isPair
			? formatTimezoneOffsetDelta(pacemateStore.now, members[0].timezone, members[1].timezone)
			: null
	);

	function toggleRecency(id: string) {
		expandedMemberId = expandedMemberId === id ? null : id;
	}

	function lastSessionLabel(userId: string): string {
		const last = pacemateStore.lastSessionFor(userId);
		if (!last) return `No ${sportConfig.nounPlural} logged yet`;
		return `${sportConfig.pastVerb} ${formatRelativeTime(last.occurredAt, pacemateStore.now)}`;
	}

	function dotBg(accent: MemberAccentKey): string {
		if (accent === 'a') return 'bg-member-a';
		if (accent === 'b') return 'bg-member-b';
		if (accent === 'c') return 'bg-member-c';
		return 'bg-member-d';
	}
</script>

{#if members.length > 0}
	<section
		class="rounded-[20px] border border-border-subtle bg-surface p-4"
		aria-label="Circle locations and live weather"
	>
		{#if isPair}
			{@const memberA = members[0]}
			{@const memberB = members[1]}
			<div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
				<!-- Member A -->
				<button
					type="button"
					onclick={() => toggleRecency(memberA.id)}
					class="group flex min-h-[48px] flex-col items-start rounded-[14px] px-2 py-1.5 text-left transition-colors hover:bg-subtle/60 focus-visible:outline-2 focus-visible:outline-brand"
				>
					<div class="flex items-center gap-1.5">
						<span class="h-2.5 w-2.5 shrink-0 rounded-full {dotBg(memberA.accentKey)}"></span>
						<span class="text-[14px] font-semibold text-ink-primary">
							{memberA.displayName}
						</span>
						{#if pacemateStore.activeMember.id === memberA.id}
							<span class="rounded-full bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-brand">
								You
							</span>
						{/if}
					</div>
					<div class="mt-1 flex items-center gap-1.5 text-[13px] text-ink-secondary">
						<span>{memberA.homeCity}</span>
						<span class="text-ink-muted">·</span>
						<span class="font-mono text-[12px] tabular-nums text-ink-primary">
							{formatLocalClock(pacemateStore.now, memberA.timezone)}
						</span>
					</div>
					<div class="mt-1 inline-flex items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[12px] font-medium text-ink-secondary">
						<WeatherIcon code={memberA.currentWeather.weatherCode} size={13} />
						<span class="font-mono tabular-nums">{memberA.currentWeather.airTempC}°C</span>
					</div>
				</button>

				<!-- Center dashed connector -->
				<div class="flex flex-col items-center gap-1 px-1 text-ink-muted" aria-hidden="true">
					<div class="flex items-center gap-1">
						<span class="h-[1.5px] w-3 border-t border-dashed border-border-subtle"></span>
						<div class="flex h-7 w-7 items-center justify-center rounded-full bg-brand-soft text-brand">
							<SportIcon {sport} size={14} strokeWidth={1.75} />
						</div>
						<span class="h-[1.5px] w-3 border-t border-dashed border-border-subtle"></span>
					</div>
					{#if pairTzDelta}
						<span class="font-mono text-[10px] tracking-wide text-ink-muted">
							{pairTzDelta}
						</span>
					{/if}
				</div>

				<!-- Member B -->
				<button
					type="button"
					onclick={() => toggleRecency(memberB.id)}
					class="group flex min-h-[48px] flex-col items-end rounded-[14px] px-2 py-1.5 text-right transition-colors hover:bg-subtle/60 focus-visible:outline-2 focus-visible:outline-brand"
				>
					<div class="flex items-center gap-1.5">
						{#if pacemateStore.activeMember.id === memberB.id}
							<span class="rounded-full bg-buoy-soft px-1.5 py-0.5 text-[10px] font-semibold text-buoy">
								You
							</span>
						{/if}
						<span class="text-[14px] font-semibold text-ink-primary">
							{memberB.displayName}
						</span>
						<span class="h-2.5 w-2.5 shrink-0 rounded-full {dotBg(memberB.accentKey)}"></span>
					</div>
					<div class="mt-1 flex items-center gap-1.5 text-[13px] text-ink-secondary">
						<span class="font-mono text-[12px] tabular-nums text-ink-primary">
							{formatLocalClock(pacemateStore.now, memberB.timezone)}
						</span>
						<span class="text-ink-muted">·</span>
						<span>{memberB.homeCity}</span>
					</div>
					<div class="mt-1 inline-flex items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[12px] font-medium text-ink-secondary">
						<span class="font-mono tabular-nums">{memberB.currentWeather.airTempC}°C</span>
						<WeatherIcon code={memberB.currentWeather.weatherCode} size={13} />
					</div>
				</button>
			</div>
		{:else}
			<!-- 3+ Member Circle (e.g. Heidelberg · Frankfurt · Eindhoven) -->
			<div class="grid grid-cols-3 gap-2">
				{#each members as member (member.id)}
					<button
						type="button"
						onclick={() => toggleRecency(member.id)}
						class="flex min-h-[56px] flex-col items-start rounded-[14px] bg-canvas/70 px-2.5 py-2 text-left transition-colors hover:bg-subtle/70 focus-visible:outline-2 focus-visible:outline-brand"
					>
						<div class="flex w-full items-center justify-between gap-1">
							<span class="inline-flex min-w-0 items-center gap-1.5">
								<span class="h-2 w-2 shrink-0 rounded-full {dotBg(member.accentKey)}"></span>
								<span class="truncate text-[13px] font-semibold text-ink-primary">
									{member.displayName}
								</span>
							</span>
							{#if pacemateStore.activeMember.id === member.id}
								<span class="shrink-0 rounded-full bg-brand-soft px-1.5 py-0.5 text-[9px] font-semibold text-brand">
									You
								</span>
							{/if}
						</div>
						<p class="mt-1 truncate text-[12px] text-ink-secondary">{member.homeCity}</p>
						<div class="mt-1.5 flex w-full items-center justify-between gap-1 text-[11px] text-ink-secondary">
							<span class="inline-flex items-center gap-1">
								<WeatherIcon code={member.currentWeather.weatherCode} size={12} />
								<span class="font-mono tabular-nums text-ink-primary">
									{member.currentWeather.airTempC}°C
								</span>
							</span>
							<span class="font-mono text-[10px] tabular-nums text-ink-muted">
								{formatLocalClock(pacemateStore.now, member.timezone)}
							</span>
						</div>
					</button>
				{/each}
			</div>
		{/if}

		{#if expandedMemberId}
			{@const target = pacemateStore.activeCircle.members[expandedMemberId]}
			{#if target}
				<div class="mt-3 flex items-center justify-between border-t border-border-subtle pt-2.5 text-[12px] text-ink-secondary">
					<span>
						<strong class="font-semibold text-ink-primary">{target.displayName}:</strong>
						{lastSessionLabel(target.id)}
					</span>
					<button
						type="button"
						onclick={() => (expandedMemberId = null)}
						class="text-[12px] font-medium text-brand hover:underline"
					>
						Hide
					</button>
				</div>
			{/if}
		{/if}
	</section>
{/if}
