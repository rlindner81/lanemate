<script lang="ts">
	import { formatLocalClock } from '$lib/domain/pace';
	import type { MemberAccentKey } from '$lib/domain/types';
	import { isWithinQuietHours } from '$lib/domain/weather';
	import { pacemateStore } from '$lib/storage/pacemate-store.svelte';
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

	let member = $derived(pacemateStore.activeMember);
	let sportConfig = $derived(pacemateStore.sportConfig);
	let isQuietNow = $derived(
		isWithinQuietHours(
			pacemateStore.now,
			member.timezone,
			member.quietHoursStart,
			member.quietHoursEnd
		)
	);

	function memberBg(accent: MemberAccentKey): string {
		if (accent === 'b') return 'bg-member-b';
		if (accent === 'c') return 'bg-member-c';
		if (accent === 'd') return 'bg-member-d';
		return 'bg-member-a';
	}

	async function copyInvite() {
		const url = `https://pacemate.app/invite/${pacemateStore.activeCircle.id}`;
		try {
			await navigator.clipboard.writeText(url);
		} catch {
			// Clipboard fallback in non-HTTPS contexts
		}
		copiedInvite = true;
		pacemateStore.pushToast('Private circle invite link copied.', 'success');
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
			Switch friend perspectives, test offline sync, and tune quiet hours.
		</p>
	</div>

	<!-- Demo Validation Controls -->
	<section class="rounded-[20px] border border-brand/30 bg-surface p-4 space-y-4">
		<div class="flex items-center justify-between">
			<div>
				<p class="text-[11px] font-semibold tracking-[0.04em] text-brand uppercase">
					Demo Perspective · {sportConfig.label}
				</p>
				<h2 class="mt-0.5 text-[16px] font-semibold text-ink-primary">
					View {pacemateStore.activeCircle.name} as…
				</h2>
			</div>
			<Users size={18} strokeWidth={1.75} class="text-brand" />
		</div>

		<!-- Perspective switcher (2 or 3+ friends) -->
		<div
			class="grid gap-2"
			class:grid-cols-2={pacemateStore.membersList.length === 2}
			class:grid-cols-3={pacemateStore.membersList.length >= 3}
		>
			{#each pacemateStore.membersList as m (m.id)}
				{@const active = pacemateStore.activeMember.id === m.id}
				<button
					type="button"
					onclick={() => pacemateStore.switchActiveMember(m.id)}
					class="flex min-h-[54px] flex-col items-start justify-center rounded-[14px] border px-3 py-2 text-left transition-colors"
					class:border-brand={active}
					class:bg-brand-soft={active}
					class:border-border-subtle={!active}
					class:bg-canvas={!active}
				>
					<span class="flex items-center gap-1.5 text-[13px] font-semibold text-ink-primary">
						<span class="h-2 w-2 shrink-0 rounded-full {memberBg(m.accentKey)}"></span>
						<span class="truncate">{m.displayName}</span>
					</span>
					<span class="truncate text-[11px] text-ink-secondary">
						{m.homeCity} · {formatLocalClock(pacemateStore.now, m.timezone)}
					</span>
				</button>
			{/each}
		</div>

		<!-- Offline simulator -->
		<div class="flex items-center justify-between gap-3 rounded-[14px] bg-canvas px-3.5 py-3">
			<div>
				<p class="flex items-center gap-1.5 text-[14px] font-semibold text-ink-primary">
					<CloudOff size={15} strokeWidth={1.75} class="text-warning" />
					Simulate Offline Mode
				</p>
				<p class="mt-0.5 text-[12px] text-ink-secondary">
					{#if pacemateStore.pendingSyncCount > 0}
						{pacemateStore.pendingSyncCount} postcard(s) waiting in local queue
					{:else}
						Test logging with zero reception & auto-sync
					{/if}
				</p>
			</div>

			<button
				type="button"
				onclick={() => pacemateStore.setSimulatedOffline(!pacemateStore.simulatedOffline)}
				class="min-h-[44px] shrink-0 rounded-full px-4 text-[13px] font-semibold transition-colors"
				class:bg-warning={pacemateStore.simulatedOffline}
				class:text-white={pacemateStore.simulatedOffline}
				class:bg-subtle={!pacemateStore.simulatedOffline}
				class:text-ink-primary={!pacemateStore.simulatedOffline}
			>
				{pacemateStore.simulatedOffline ? 'Offline On' : 'Online'}
			</button>
		</div>

		{#if pacemateStore.pendingSyncCount > 0 && !pacemateStore.isOffline}
			<button
				type="button"
				onclick={() => pacemateStore.flushPendingSync()}
				class="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[14px] bg-success-soft text-[13px] font-semibold text-success"
			>
				<RefreshCw size={15} strokeWidth={1.75} />
				<span>Sync {pacemateStore.pendingSyncCount} pending postcard(s)</span>
			</button>
		{/if}

		<button
			type="button"
			onclick={() => pacemateStore.resetDemoData()}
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
			Light mode is tuned for bright outdoor glare.
		</p>
		<div class="mt-3 grid grid-cols-2 gap-2">
			<button
				type="button"
				onclick={() => pacemateStore.setTheme('light')}
				class="flex min-h-[48px] items-center justify-center gap-2 rounded-[14px] border text-[13px] font-semibold transition-colors"
				class:border-brand={pacemateStore.theme === 'light'}
				class:bg-brand-soft={pacemateStore.theme === 'light'}
				class:text-brand={pacemateStore.theme === 'light'}
				class:border-border-subtle={pacemateStore.theme !== 'light'}
				class:text-ink-secondary={pacemateStore.theme !== 'light'}
			>
				<Sun size={16} strokeWidth={1.75} />
				<span>Sunlit Morning</span>
			</button>
			<button
				type="button"
				onclick={() => pacemateStore.setTheme('dark')}
				class="flex min-h-[48px] items-center justify-center gap-2 rounded-[14px] border text-[13px] font-semibold transition-colors"
				class:border-brand={pacemateStore.theme === 'dark'}
				class:bg-brand-soft={pacemateStore.theme === 'dark'}
				class:text-brand={pacemateStore.theme === 'dark'}
				class:border-border-subtle={pacemateStore.theme !== 'dark'}
				class:text-ink-secondary={pacemateStore.theme !== 'dark'}
			>
				<Moon size={16} strokeWidth={1.75} />
				<span>Evening Glow</span>
			</button>
		</div>
	</section>

	<!-- Member Preferences & Quiet Hours -->
	<section class="rounded-[20px] border border-border-subtle bg-surface p-4 space-y-4">
		<div>
			<h2 class="text-[15px] font-semibold text-ink-primary">
				{member.displayName}’s Rhythm & Quiet Hours
			</h2>
			<p class="mt-0.5 text-[12px] text-ink-secondary">
				Timezone: <span class="font-mono">{member.timezone}</span>
			</p>
		</div>

		<div>
			<span class="block text-[12px] font-medium text-ink-secondary">
				{sportConfig.rhythmName} target
			</span>
			<div class="mt-2 grid grid-cols-3 gap-2">
				{#each [1, 2, 3] as target (target)}
					<button
						type="button"
						onclick={() =>
							pacemateStore.updateMemberPreferences(member.id, {
								weeklyTargetSessions: target
							})}
						class="min-h-[44px] rounded-[12px] border font-mono text-[13px] font-semibold transition-colors"
						class:border-brand={member.weeklyTargetSessions === target}
						class:bg-brand-soft={member.weeklyTargetSessions === target}
						class:text-brand={member.weeklyTargetSessions === target}
						class:border-border-subtle={member.weeklyTargetSessions !== target}
						class:text-ink-secondary={member.weeklyTargetSessions !== target}
					>
						{target} / week
					</button>
				{/each}
			</div>
		</div>

		<div class="rounded-[14px] bg-canvas p-3.5">
			<div class="flex items-center justify-between gap-2">
				<span class="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-primary">
					<BellOff size={15} strokeWidth={1.75} class="text-brand" />
					Ping Quiet Hours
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
				No {sportConfig.pingName} notifications between
				<span class="font-mono text-ink-primary">
					{String(member.quietHoursStart ?? 22).padStart(2, '0')}:00
				</span>
				and
				<span class="font-mono text-ink-primary">
					{String(member.quietHoursEnd ?? 7).padStart(2, '0')}:00
				</span>
				local time.
			</p>
		</div>
	</section>

	<!-- Private Circle Invite Preview -->
	<section class="rounded-[20px] border border-border-subtle bg-surface p-4">
		<h2 class="text-[15px] font-semibold text-ink-primary">Private Circle Invite</h2>
		<p class="mt-0.5 text-[13px] text-ink-secondary">
			Share a single-use link to bring a close friend into {pacemateStore.activeCircle.name}.
		</p>
		<button
			type="button"
			onclick={copyInvite}
			class="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[14px] border border-border-subtle bg-canvas text-[14px] font-semibold text-ink-primary transition-colors hover:border-brand hover:text-brand"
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
