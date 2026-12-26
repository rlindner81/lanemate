<script lang="ts">
	import { formatLocalClock } from '$lib/domain/pace';
	import { isWithinQuietHours } from '$lib/domain/weather';
	import { laneStore } from '$lib/storage/lane-store.svelte';
	import {
		BellOff,
		Check,
		CloudOff,
		Copy,
		Moon,
		RefreshCw,
		RotateCcw,
		Sun,
		Users
	} from 'lucide-svelte';

	let copiedInvite = $state(false);

	let swimmer = $derived(laneStore.activeSwimmer);
	let isQuietNow = $derived(
		isWithinQuietHours(
			laneStore.now,
			swimmer.timezone,
			swimmer.quietHoursStart,
			swimmer.quietHoursEnd
		)
	);

	async function copyInvite() {
		const url = 'https://lanemate.app/invite/de-cy-summer-lane';
		try {
			await navigator.clipboard.writeText(url);
		} catch {
			// Clipboard fallback in non-HTTPS contexts
		}
		copiedInvite = true;
		laneStore.pushToast('Private Lane invite link copied.', 'success');
		setTimeout(() => {
			copiedInvite = false;
		}, 2000);
	}
</script>

<div class="space-y-4">
	<div>
		<h1 class="text-[22px] leading-[28px] font-bold tracking-[-0.02em] text-ink-primary">
			Profile & Demo
		</h1>
		<p class="mt-0.5 text-[14px] text-ink-secondary">
			Switch perspectives, test poolside offline sync, and tune quiet hours.
		</p>
	</div>

	<!-- Demo Validation Controls -->
	<section class="rounded-[20px] border border-pool/30 bg-surface p-4 space-y-4">
		<div class="flex items-center justify-between">
			<div>
				<p class="text-[11px] font-semibold tracking-[0.04em] text-pool uppercase">
					Offline Demo Controls
				</p>
				<h2 class="mt-0.5 text-[16px] font-semibold text-ink-primary">
					Validate both sides of the Lane
				</h2>
			</div>
			<Users size={18} strokeWidth={1.75} class="text-pool" />
		</div>

		<!-- Perspective switcher -->
		<div class="grid grid-cols-2 gap-2">
			{#each laneStore.membersList as member (member.id)}
				{@const active = laneStore.activeUserId === member.id}
				<button
					type="button"
					onclick={() => laneStore.switchActiveSwimmer(member.id)}
					class="flex min-h-[54px] flex-col items-start justify-center rounded-[14px] border px-3.5 py-2 text-left transition-colors"
					class:border-pool={active && member.accentKey === 'pool'}
					class:bg-pool-soft={active && member.accentKey === 'pool'}
					class:border-buoy={active && member.accentKey === 'sun'}
					class:bg-buoy-soft={active && member.accentKey === 'sun'}
					class:border-border-subtle={!active}
					class:bg-canvas={!active}
				>
					<span class="flex items-center gap-1.5 text-[14px] font-semibold text-ink-primary">
						<span
							class="h-2 w-2 rounded-full"
							class:bg-swimmer-a={member.accentKey === 'pool'}
							class:bg-swimmer-b={member.accentKey === 'sun'}
						></span>
						{member.displayName}
					</span>
					<span class="text-[12px] text-ink-secondary">
						{member.homeCity} · {formatLocalClock(laneStore.now, member.timezone)}
					</span>
				</button>
			{/each}
		</div>

		<!-- Offline poolside simulator -->
		<div class="flex items-center justify-between gap-3 rounded-[14px] bg-canvas px-3.5 py-3">
			<div>
				<p class="flex items-center gap-1.5 text-[14px] font-semibold text-ink-primary">
					<CloudOff size={15} strokeWidth={1.75} class="text-warning" />
					Simulate Hallenbad Offline
				</p>
				<p class="mt-0.5 text-[12px] text-ink-secondary">
					{#if laneStore.pendingSyncCount > 0}
						{laneStore.pendingSyncCount} swim(s) waiting in local queue
					{:else}
						Test logging with zero reception & auto-sync
					{/if}
				</p>
			</div>

			<button
				type="button"
				onclick={() => laneStore.setSimulatedOffline(!laneStore.simulatedOffline)}
				class="min-h-[44px] shrink-0 rounded-full px-4 text-[13px] font-semibold transition-colors"
				class:bg-warning={laneStore.simulatedOffline}
				class:text-white={laneStore.simulatedOffline}
				class:bg-subtle={!laneStore.simulatedOffline}
				class:text-ink-primary={!laneStore.simulatedOffline}
			>
				{laneStore.simulatedOffline ? 'Offline On' : 'Online'}
			</button>
		</div>

		{#if laneStore.pendingSyncCount > 0 && !laneStore.isOffline}
			<button
				type="button"
				onclick={() => laneStore.flushPendingSync()}
				class="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[14px] bg-success-soft text-[13px] font-semibold text-success"
			>
				<RefreshCw size={15} strokeWidth={1.75} />
				<span>Sync {laneStore.pendingSyncCount} pending swim(s)</span>
			</button>
		{/if}

		<button
			type="button"
			onclick={() => laneStore.resetDemoData()}
			class="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[14px] border border-border-subtle bg-canvas text-[13px] font-semibold text-ink-secondary transition-colors hover:border-danger hover:text-danger"
		>
			<RotateCcw size={15} strokeWidth={1.75} />
			<span>Reset Demo Data</span>
		</button>
	</section>

	<!-- Appearance -->
	<section class="rounded-[20px] border border-border-subtle bg-surface p-4">
		<h2 class="text-[15px] font-semibold text-ink-primary">Theme</h2>
		<p class="mt-0.5 text-[12px] text-ink-secondary">
			Light mode is tuned for outdoor poolside glare.
		</p>
		<div class="mt-3 grid grid-cols-2 gap-2">
			<button
				type="button"
				onclick={() => laneStore.setTheme('light')}
				class="flex min-h-[48px] items-center justify-center gap-2 rounded-[14px] border text-[13px] font-semibold transition-colors"
				class:border-pool={laneStore.theme === 'light'}
				class:bg-pool-soft={laneStore.theme === 'light'}
				class:text-pool={laneStore.theme === 'light'}
				class:border-border-subtle={laneStore.theme !== 'light'}
				class:text-ink-secondary={laneStore.theme !== 'light'}
			>
				<Sun size={16} strokeWidth={1.75} />
				<span>Freibad Morning</span>
			</button>
			<button
				type="button"
				onclick={() => laneStore.setTheme('dark')}
				class="flex min-h-[48px] items-center justify-center gap-2 rounded-[14px] border text-[13px] font-semibold transition-colors"
				class:border-pool={laneStore.theme === 'dark'}
				class:bg-pool-soft={laneStore.theme === 'dark'}
				class:text-pool={laneStore.theme === 'dark'}
				class:border-border-subtle={laneStore.theme !== 'dark'}
				class:text-ink-secondary={laneStore.theme !== 'dark'}
			>
				<Moon size={16} strokeWidth={1.75} />
				<span>Evening Hallenbad</span>
			</button>
		</div>
	</section>

	<!-- Swimmer Preferences & Quiet Hours -->
	<section class="rounded-[20px] border border-border-subtle bg-surface p-4 space-y-4">
		<div>
			<h2 class="text-[15px] font-semibold text-ink-primary">
				{swimmer.displayName}’s Rhythm & Quiet Hours
			</h2>
			<p class="mt-0.5 text-[12px] text-ink-secondary">
				Timezone: <span class="font-mono">{swimmer.timezone}</span>
			</p>
		</div>

		<div>
			<span class="block text-[12px] font-medium text-ink-secondary">
				Weekly Wave target
			</span>
			<div class="mt-2 grid grid-cols-3 gap-2">
				{#each [1, 2, 3] as target (target)}
					<button
						type="button"
						onclick={() =>
							laneStore.updateSwimmerPreferences(swimmer.id, {
								weeklyTargetSwims: target
							})}
						class="min-h-[44px] rounded-[12px] border font-mono text-[13px] font-semibold transition-colors"
						class:border-pool={swimmer.weeklyTargetSwims === target}
						class:bg-pool-soft={swimmer.weeklyTargetSwims === target}
						class:text-pool={swimmer.weeklyTargetSwims === target}
						class:border-border-subtle={swimmer.weeklyTargetSwims !== target}
						class:text-ink-secondary={swimmer.weeklyTargetSwims !== target}
					>
						{target} / week
					</button>
				{/each}
			</div>
		</div>

		<div class="rounded-[14px] bg-canvas p-3.5">
			<div class="flex items-center justify-between gap-2">
				<span class="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-primary">
					<BellOff size={15} strokeWidth={1.75} class="text-pool" />
					Splash Quiet Hours
				</span>
				<span
					class="rounded-full px-2 py-0.5 text-[11px] font-semibold"
					class:bg-warning-soft={isQuietNow}
					class:text-warning={isQuietNow}
					class:bg-success-soft={!isQuietNow}
					class:text-success={!isQuietNow}
				>
					{isQuietNow ? 'Quiet now' : 'Awake'}
				</span>
			</div>
			<p class="mt-1 text-[12px] text-ink-secondary">
				No Splash notifications between
				<span class="font-mono text-ink-primary">
					{String(swimmer.quietHoursStart ?? 22).padStart(2, '0')}:00
				</span>
				and
				<span class="font-mono text-ink-primary">
					{String(swimmer.quietHoursEnd ?? 7).padStart(2, '0')}:00
				</span>
				local time.
			</p>
		</div>
	</section>

	<!-- Private Lane Invite Preview -->
	<section class="rounded-[20px] border border-border-subtle bg-surface p-4">
		<h2 class="text-[15px] font-semibold text-ink-primary">Private Lane Invite</h2>
		<p class="mt-0.5 text-[13px] text-ink-secondary">
			Share a single-use link to bring a close swim buddy into {laneStore.lane.name}.
		</p>
		<button
			type="button"
			onclick={copyInvite}
			class="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[14px] border border-border-subtle bg-canvas text-[14px] font-semibold text-ink-primary transition-colors hover:border-pool hover:text-pool"
		>
			{#if copiedInvite}
				<Check size={16} strokeWidth={2} class="text-success" />
				<span>Link Copied</span>
			{:else}
				<Copy size={16} strokeWidth={1.75} />
				<span>Copy Invite Link</span>
			{/if}
		</button>
	</section>
</div>
