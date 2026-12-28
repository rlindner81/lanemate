<script lang="ts">
	import SportIcon from '$lib/components/ui/SportIcon.svelte';
	import { getCrossingMilestones } from '$lib/domain/crossing';
	import { formatDistanceForSport, formatDistanceKm } from '$lib/domain/pace';
	import type { MemberAccentKey } from '$lib/domain/types';
	import { pacemateStore } from '$lib/storage/pacemate-store.svelte';
	import { Award, Check, Compass, PauseCircle, Plus, Trophy, X } from 'lucide-svelte';

	let showNewChallenge = $state(false);
	let challengeTitle = $state('');
	let challengeMode = $state<'coop' | 'duel'>('coop');
	let challengeMetric = $state<'distance_meters' | 'session_count'>('distance_meters');
	let challengeTarget = $state('10000');
	let challengeDays = $state('7');
	let challengeError = $state<string | null>(null);

	let sport = $derived(pacemateStore.activeSport);
	let sportConfig = $derived(pacemateStore.sportConfig);
	let milestones = $derived(getCrossingMilestones(sport));
	let crossing = $derived(pacemateStore.crossing);
	let rhythm = $derived(pacemateStore.rhythm);
	let activeMemberWeek = $derived(
		rhythm.currentWeek.members.find((m) => m.userId === pacemateStore.activeMember.id)
	);
	let activeChallenges = $derived(
		pacemateStore.challengeProgressList.filter((c) => !c.isCompleted)
	);
	let pastChallenges = $derived(
		pacemateStore.challengeProgressList.filter((c) => c.isCompleted)
	);

	// Keep default challenge target aligned when switching sports
	$effect(() => {
		if (!showNewChallenge) {
			challengeTarget = String(
				challengeMetric === 'distance_meters'
					? sportConfig.challengeDefaultTargetMeters
					: Math.max(4, pacemateStore.membersList.length * 2)
			);
		}
	});

	function memberBg(accent: MemberAccentKey): string {
		if (accent === 'b') return 'bg-member-b';
		if (accent === 'c') return 'bg-member-c';
		if (accent === 'd') return 'bg-member-d';
		return 'bg-member-a';
	}

	function submitChallenge(event: SubmitEvent) {
		event.preventDefault();
		challengeError = null;
		try {
			pacemateStore.createChallenge({
				title: challengeTitle.trim(),
				mode: challengeMode,
				metric: challengeMetric,
				targetValue: challengeMode === 'coop' ? Number(challengeTarget) : null,
				durationDays: Number(challengeDays)
			});
			challengeTitle = '';
			showNewChallenge = false;
		} catch (err) {
			challengeError = err instanceof Error ? err.message : 'Check challenge fields';
		}
	}

	function formatChallengeMetric(
		value: number,
		metric: 'distance_meters' | 'session_count'
	): string {
		if (metric === 'session_count') {
			return `${value} ${value === 1 ? sportConfig.noun : sportConfig.nounPlural}`;
		}
		return value >= 1000 ? formatDistanceKm(value, 1) : formatDistanceForSport(value, sport);
	}
</script>

<div class="space-y-5">
	<div>
		<h1 class="text-[22px] leading-[28px] font-bold tracking-[-0.02em] text-ink-primary">
			Shared Goals
		</h1>
		<p class="mt-0.5 text-[14px] text-ink-secondary">
			Every kilometer across {pacemateStore.activeCircle.name} moves the same crossing forward.
		</p>
	</div>

	<!-- 1. The Crossing Hero & Milestone Ladder -->
	<section class="rounded-[20px] border border-border-subtle bg-surface p-5">
		<div class="flex items-start justify-between gap-3">
			<div>
				<p class="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.04em] text-brand uppercase">
					<Compass size={13} strokeWidth={1.75} />
					The Crossing · {sportConfig.label}
				</p>
				<h2 class="mt-1 font-serif text-[25px] leading-[31px] font-semibold tracking-[-0.015em] text-ink-primary">
					{crossing.activeMilestone.title}
				</h2>
				<p class="mt-0.5 text-[13px] text-ink-secondary">
					{crossing.activeMilestone.subtitle}
				</p>
			</div>
			<div class="shrink-0 text-right">
				<p class="font-mono text-[20px] font-bold tabular-nums text-ink-primary">
					{formatDistanceKm(crossing.totalMeters, 1)}
				</p>
				<p class="font-mono text-[12px] tabular-nums text-ink-muted">
					of {formatDistanceKm(crossing.activeMilestone.targetMeters, 0)}
				</p>
			</div>
		</div>

		<!-- Combined proportional bar -->
		<div class="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-subtle">
			<div class="flex h-full w-full">
				{#each crossing.contributions as contrib (contrib.userId)}
					<div
						class="h-full transition-all duration-500 {memberBg(contrib.accentKey)}"
						style="width: {contrib.percentOfTarget}%"
					></div>
				{/each}
			</div>
		</div>

		<div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px]">
			<div class="flex flex-wrap items-center gap-x-4 gap-y-1">
				{#each crossing.contributions as contrib (contrib.userId)}
					<span class="inline-flex items-center gap-1.5 text-ink-secondary">
						<span class="h-2.5 w-2.5 rounded-full {memberBg(contrib.accentKey)}"></span>
						<span class="font-medium text-ink-primary">{contrib.displayName}</span>
						<span class="font-mono text-[12px] tabular-nums">
							{formatDistanceKm(contrib.meters, 1)}
						</span>
					</span>
				{/each}
			</div>
			<span class="font-mono text-[12px] tabular-nums text-brand">
				{formatDistanceKm(crossing.remainingMeters, 1)} to go
			</span>
		</div>

		<!-- Milestone Ladder -->
		<div class="mt-5 space-y-2 border-t border-border-subtle pt-4">
			{#each milestones as milestone, idx (milestone.id)}
				{@const completed = idx < crossing.activeIndex || crossing.allCompleted}
				{@const isCurrent = idx === crossing.activeIndex && !crossing.allCompleted}
				<div
					class="flex items-center justify-between gap-3 rounded-[14px] px-3 py-2.5"
					class:bg-brand-soft={isCurrent}
					class:bg-subtle={!isCurrent && completed}
				>
					<div class="flex items-center gap-2.5">
						<div
							class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold"
							class:bg-success={completed}
							class:text-white={completed || isCurrent}
							class:bg-brand={isCurrent}
							class:bg-subtle={!completed && !isCurrent}
							class:text-ink-muted={!completed && !isCurrent}
						>
							{#if completed}
								<Check size={14} strokeWidth={2.25} />
							{:else}
								{idx + 1}
							{/if}
						</div>
						<div>
							<p
								class="text-[14px] font-semibold"
								class:text-ink-primary={completed || isCurrent}
								class:text-ink-muted={!completed && !isCurrent}
							>
								{milestone.title}
							</p>
							{#if isCurrent}
								<p class="text-[12px] text-brand">Active crossing</p>
							{/if}
						</div>
					</div>
					<span class="font-mono text-[12px] font-medium tabular-nums text-ink-secondary">
						{formatDistanceKm(milestone.targetMeters, 0)}
					</span>
				</div>
			{/each}
		</div>
	</section>

	<!-- 2. Weekly Rhythm -->
	<section class="rounded-[20px] border border-border-subtle bg-surface p-5">
		<div class="flex items-start justify-between gap-3">
			<div>
				<p class="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.04em] text-success uppercase">
					<SportIcon {sport} size={13} strokeWidth={1.75} />
					{sportConfig.rhythmName}
				</p>
				<h2 class="mt-1 text-[20px] font-bold tracking-tight text-ink-primary">
					{rhythm.streakWeeks} {rhythm.streakWeeks === 1 ? 'week' : 'weeks'} rolling
				</h2>
				<p class="mt-0.5 text-[13px] text-ink-secondary">
					Everyone hits their weekly target (or pauses for travel).
				</p>
			</div>
			<div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-success-soft font-mono text-[16px] font-bold text-success">
				{rhythm.streakWeeks}w
			</div>
		</div>

		<!-- This week's per-member rhythm -->
		<div
			class="mt-4 grid gap-2.5"
			class:grid-cols-2={rhythm.currentWeek.members.length === 2}
			class:grid-cols-3={rhythm.currentWeek.members.length >= 3}
		>
			{#each rhythm.currentWeek.members as member (member.userId)}
				<div class="rounded-[14px] border border-border-subtle bg-canvas p-3">
					<div class="flex items-center justify-between gap-1">
						<span class="inline-flex min-w-0 items-center gap-1.5 text-[13px] font-semibold text-ink-primary">
							<span class="h-2 w-2 shrink-0 rounded-full {memberBg(member.accentKey)}"></span>
							<span class="truncate">{member.displayName}</span>
						</span>
						{#if member.satisfied}
							<span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
								<Check size={12} strokeWidth={2.25} />
							</span>
						{/if}
					</div>
					<p class="mt-1.5 text-[12px] text-ink-secondary">
						{#if member.isPaused}
							Paused ({member.pauseReason ?? 'Travel'})
						{:else}
							<span class="font-mono tabular-nums text-ink-primary">
								{member.sessionsCount}/{member.targetSessions}
							</span>
							{member.targetSessions === 1 ? sportConfig.noun : sportConfig.nounPlural}
						{/if}
					</p>
				</div>
			{/each}
		</div>

		<!-- Recent 6-week strip -->
		<div class="mt-4 flex items-center justify-between gap-2 rounded-[14px] bg-subtle/70 px-3 py-2.5">
			<span class="text-[12px] font-medium text-ink-secondary">Last 6 weeks</span>
			<div class="flex items-center gap-1.5">
				{#each [...rhythm.recentWeeks].reverse() as wk (wk.weekStart)}
					<div
						title="Week of {wk.weekStart}: {wk.allSatisfied ? 'Rhythm kept' : 'In progress / missed'}"
						class="h-3.5 w-6 rounded-full"
						class:bg-success={wk.allSatisfied}
						class:bg-border-subtle={!wk.allSatisfied}
					></div>
				{/each}
			</div>
		</div>

		<!-- Forgiving Pause / Travel Week toggle -->
		<div class="mt-3.5 flex items-center justify-between gap-3 border-t border-border-subtle pt-3.5">
			<div class="text-[12px] text-ink-secondary">
				{#if activeMemberWeek?.isPaused}
					Your rhythm is paused this week for travel.
				{:else}
					Traveling or under the weather this week?
				{/if}
			</div>
			<button
				type="button"
				onclick={() => pacemateStore.toggleCurrentWeekPause('Travel / rest week')}
				class="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[14px] border border-border-subtle bg-canvas px-3.5 text-[13px] font-semibold text-ink-primary transition-colors hover:border-brand hover:text-brand"
			>
				<PauseCircle size={15} strokeWidth={1.75} />
				<span>{activeMemberWeek?.isPaused ? 'Resume Week' : 'Pause Week'}</span>
			</button>
		</div>
	</section>

	<!-- 3. Friendly Challenges -->
	<section class="space-y-3">
		<div class="flex items-center justify-between">
			<h2 class="text-[16px] font-semibold text-ink-primary">Friendly Challenges</h2>
			<button
				type="button"
				onclick={() => (showNewChallenge = !showNewChallenge)}
				class="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-buoy-soft px-3.5 text-[13px] font-semibold text-buoy transition-colors hover:bg-buoy hover:text-white"
			>
				{#if showNewChallenge}
					<X size={15} strokeWidth={1.75} />
					<span>Cancel</span>
				{:else}
					<Plus size={15} strokeWidth={2} />
					<span>New Challenge</span>
				{/if}
			</button>
		</div>

		{#if showNewChallenge}
			<form
				onsubmit={submitChallenge}
				class="space-y-3 rounded-[20px] border border-buoy/30 bg-surface p-4"
			>
				<div class="grid grid-cols-2 gap-2">
					<button
						type="button"
						onclick={() => (challengeMode = 'coop')}
						class="min-h-[44px] rounded-[12px] border text-[13px] font-semibold"
						class:border-brand={challengeMode === 'coop'}
						class:bg-brand-soft={challengeMode === 'coop'}
						class:text-brand={challengeMode === 'coop'}
						class:border-border-subtle={challengeMode !== 'coop'}
						class:text-ink-secondary={challengeMode !== 'coop'}
					>
						Co-op Together
					</button>
					<button
						type="button"
						onclick={() => (challengeMode = 'duel')}
						class="min-h-[44px] rounded-[12px] border text-[13px] font-semibold"
						class:border-buoy={challengeMode === 'duel'}
						class:bg-buoy-soft={challengeMode === 'duel'}
						class:text-buoy={challengeMode === 'duel'}
						class:border-border-subtle={challengeMode !== 'duel'}
						class:text-ink-secondary={challengeMode !== 'duel'}
					>
						Friendly Duel
					</button>
				</div>

				<input
					type="text"
					required
					maxlength={60}
					bind:value={challengeTitle}
					placeholder={challengeMode === 'coop'
						? sportConfig.challengeTitlePlaceholderCoop
						: sportConfig.challengeTitlePlaceholderDuel}
					class="min-h-[48px] w-full rounded-[14px] border border-border-subtle bg-canvas px-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-brand focus:outline-none"
				/>

				<div class="grid grid-cols-2 gap-2.5">
					<label class="block">
						<span class="text-[12px] font-medium text-ink-secondary">Metric</span>
						<select
							bind:value={challengeMetric}
							class="mt-1 min-h-[44px] w-full rounded-[12px] border border-border-subtle bg-canvas px-3 text-[13px] text-ink-primary"
						>
							<option value="distance_meters">Distance (m)</option>
							<option value="session_count">
								{sportConfig.shortLabel} count
							</option>
						</select>
					</label>

					<label class="block">
						<span class="text-[12px] font-medium text-ink-secondary">Duration</span>
						<select
							bind:value={challengeDays}
							class="mt-1 min-h-[44px] w-full rounded-[12px] border border-border-subtle bg-canvas px-3 text-[13px] text-ink-primary"
						>
							<option value="3">3 days</option>
							<option value="7">1 week</option>
							<option value="30">1 month</option>
						</select>
					</label>
				</div>

				{#if challengeMode === 'coop'}
					<label class="block">
						<span class="text-[12px] font-medium text-ink-secondary">
							Combined goal ({challengeMetric === 'distance_meters'
								? 'meters'
								: sportConfig.nounPlural})
						</span>
						<input
							type="number"
							min="1"
							bind:value={challengeTarget}
							class="mt-1 min-h-[44px] w-full rounded-[12px] border border-border-subtle bg-canvas px-3 font-mono text-[14px] text-ink-primary"
						/>
					</label>
				{/if}

				{#if challengeError}
					<p class="text-[12px] font-medium text-danger">{challengeError}</p>
				{/if}

				<button
					type="submit"
					class="min-h-[48px] w-full rounded-[14px] bg-brand text-[14px] font-semibold text-white hover:bg-brand-hover"
				>
					Start Challenge
				</button>
			</form>
		{/if}

		{#each activeChallenges as item (item.challenge.id)}
			<div class="rounded-[20px] border border-border-subtle bg-surface p-4">
				<div class="flex items-start justify-between gap-2">
					<div>
						<span
							class="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase"
							class:bg-brand-soft={item.challenge.mode === 'coop'}
							class:text-brand={item.challenge.mode === 'coop'}
							class:bg-buoy-soft={item.challenge.mode === 'duel'}
							class:text-buoy={item.challenge.mode === 'duel'}
						>
							{item.challenge.mode === 'coop' ? 'Co-op' : 'Duel'}
						</span>
						<h3 class="mt-1.5 text-[16px] font-semibold text-ink-primary">
							{item.challenge.title}
						</h3>
					</div>
					<span class="font-mono text-[12px] text-ink-muted">
						{item.daysRemaining}d left
					</span>
				</div>

				{#if item.challenge.mode === 'coop' && item.challenge.targetValue}
					<div class="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-subtle">
						<div
							class="h-full rounded-full bg-brand transition-all duration-500"
							style="width: {item.percentComplete}%"
						></div>
					</div>
					<div class="mt-2 flex items-center justify-between text-[12px] text-ink-secondary">
						<span class="font-mono tabular-nums text-ink-primary">
							{formatChallengeMetric(item.totalValue, item.challenge.metric)} /
							{formatChallengeMetric(item.challenge.targetValue, item.challenge.metric)}
						</span>
						<span class="font-mono tabular-nums">{item.percentComplete}%</span>
					</div>
				{:else}
					<div
						class="mt-3 grid gap-2"
						class:grid-cols-2={item.participants.length === 2}
						class:grid-cols-3={item.participants.length >= 3}
					>
						{#each item.participants as p (p.userId)}
							<div class="rounded-[12px] bg-subtle/70 px-3 py-2">
								<p class="truncate text-[12px] font-medium text-ink-secondary">
									{p.displayName}
								</p>
								<p class="mt-0.5 font-mono text-[15px] font-bold tabular-nums text-ink-primary">
									{formatChallengeMetric(p.value, item.challenge.metric)}
								</p>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/each}

		{#if pastChallenges.length > 0}
			<div class="space-y-2 pt-1">
				<p class="text-[11px] font-semibold tracking-[0.04em] text-ink-muted uppercase">
					Past Challenges
				</p>
				{#each pastChallenges as item (item.challenge.id)}
					<div class="flex items-center justify-between gap-3 rounded-[16px] border border-border-subtle bg-surface/70 px-4 py-3">
						<div class="flex items-center gap-2.5">
							<div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-buoy-soft text-buoy">
								{#if item.challenge.mode === 'duel'}
									<Trophy size={15} strokeWidth={1.75} />
								{:else}
									<Award size={15} strokeWidth={1.75} />
								{/if}
							</div>
							<div>
								<p class="text-[14px] font-semibold text-ink-primary">
									{item.challenge.title}
								</p>
								<p class="text-[12px] text-ink-secondary">
									{#if item.challenge.mode === 'duel' && item.leader}
										{item.leader.displayName} edged ahead by
										{formatChallengeMetric(item.leadMargin, item.challenge.metric)}. Rematch?
									{:else}
										Completed together ·
										{formatChallengeMetric(item.totalValue, item.challenge.metric)}
									{/if}
								</p>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</section>
</div>
