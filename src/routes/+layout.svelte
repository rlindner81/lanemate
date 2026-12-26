<script lang="ts">
	import '../app.css';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import QuickLogSheet from '$lib/components/logger/QuickLogSheet.svelte';
	import ToastStack from '$lib/components/ui/ToastStack.svelte';
	import { laneStore } from '$lib/storage/lane-store.svelte';
	import {
		CloudOff,
		Compass,
		MapPin,
		Plus,
		User,
		Waves,
		WifiOff
	} from 'lucide-svelte';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	laneStore.init();

	let pathname = $derived(page.url.pathname);

	function isActive(href: string): boolean {
		if (href === '/') return pathname === '/';
		return pathname.startsWith(href);
	}
</script>

<div class="min-h-dvh bg-canvas text-ink-primary">
	<!-- Top compact bar with Lanemate title + quick demo perspective switcher -->
	<header class="sticky top-0 z-30 border-b border-border-subtle/80 bg-canvas/90 backdrop-blur-md pt-[env(safe-area-inset-top)]">
		<div class="mx-auto flex max-w-[520px] items-center justify-between gap-2 px-4 py-2.5">
			<a href={resolve('/')} class="flex items-center gap-2">
				<span class="flex h-8 w-8 items-center justify-center rounded-[10px] bg-pool text-white">
					<Waves size={17} strokeWidth={2} />
				</span>
				<div>
					<span class="block text-[16px] leading-tight font-bold tracking-tight text-ink-primary">
						Lanemate
					</span>
					<span class="block text-[11px] leading-tight text-ink-muted">
						{laneStore.lane.name}
					</span>
				</div>
			</a>

			<!-- Compact Demo Swimmer Switcher + Offline Pill -->
			<div class="flex items-center gap-1.5">
				{#if laneStore.isOffline}
					<button
						type="button"
						onclick={() => laneStore.setSimulatedOffline(false)}
						title="Offline mode active — click to reconnect"
						class="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-warning-soft px-2.5 text-[11px] font-semibold text-warning"
					>
						<WifiOff size={13} strokeWidth={1.75} />
						<span>Offline</span>
						{#if laneStore.pendingSyncCount > 0}
							<span class="font-mono">({laneStore.pendingSyncCount})</span>
						{/if}
					</button>
				{/if}

				<div
					class="inline-flex rounded-full border border-border-subtle bg-surface p-0.5"
					role="group"
					aria-label="Switch active demo swimmer"
				>
					{#each laneStore.membersList as member (member.id)}
						{@const active = laneStore.activeUserId === member.id}
						<button
							type="button"
							onclick={() => laneStore.switchActiveSwimmer(member.id)}
							class="inline-flex min-h-[32px] items-center gap-1 rounded-full px-2.5 text-[12px] font-semibold transition-colors"
							class:bg-pool-soft={active && member.accentKey === 'pool'}
							class:text-pool={active && member.accentKey === 'pool'}
							class:bg-buoy-soft={active && member.accentKey === 'sun'}
							class:text-buoy={active && member.accentKey === 'sun'}
							class:text-ink-muted={!active}
						>
							<span
								class="h-1.5 w-1.5 rounded-full"
								class:bg-swimmer-a={member.accentKey === 'pool'}
								class:bg-swimmer-b={member.accentKey === 'sun'}
							></span>
							<span>{member.displayName}</span>
						</button>
					{/each}
				</div>
			</div>
		</div>
	</header>

	{#if laneStore.isOffline}
		<div class="mx-auto max-w-[520px] px-4 pt-3">
			<div class="flex items-center justify-between gap-2 rounded-[14px] border border-warning/30 bg-warning-soft px-3.5 py-2 text-[12px] text-warning">
				<span class="inline-flex items-center gap-1.5 font-medium">
					<CloudOff size={14} strokeWidth={1.75} />
					Poolside offline mode — new swims save locally
				</span>
				<button
					type="button"
					onclick={() => laneStore.setSimulatedOffline(false)}
					class="font-semibold underline"
				>
					Go online
				</button>
			</div>
		</div>
	{/if}

	<!-- Main mobile-first reading lane -->
	<main class="mx-auto max-w-[520px] px-4 pt-4 pb-[calc(96px+env(safe-area-inset-bottom))]">
		{@render children()}
	</main>

	<!-- Bottom Navigation Bar with elevated center + Log CTA -->
	<nav
		aria-label="Primary navigation"
		class="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-surface/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[var(--shadow-float)]"
	>
		<div class="mx-auto grid h-16 max-w-[520px] grid-cols-5 items-center px-2">
			<a
				href={resolve('/')}
				class="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[12px] transition-colors"
				class:text-pool={isActive('/')}
				class:text-ink-muted={!isActive('/')}
			>
				<Waves size={20} strokeWidth={1.75} />
				<span class="text-[11px] font-semibold tracking-[0.02em]">Lane</span>
			</a>

			<a
				href={resolve('/goals')}
				class="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[12px] transition-colors"
				class:text-pool={isActive('/goals')}
				class:text-ink-muted={!isActive('/goals')}
			>
				<Compass size={20} strokeWidth={1.75} />
				<span class="text-[11px] font-semibold tracking-[0.02em]">Goals</span>
			</a>

			<!-- Central elevated Quick-Log button -->
			<div class="flex justify-center">
				<button
					type="button"
					onclick={() => (laneStore.quickLogOpen = true)}
					class="flex h-[52px] w-[52px] -translate-y-2.5 items-center justify-center rounded-full bg-pool text-white shadow-[var(--shadow-float)] transition-transform hover:bg-pool-hover active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pool"
					aria-label="Log a swim"
				>
					<Plus size={24} strokeWidth={2.25} />
				</button>
			</div>

			<a
				href={resolve('/pools')}
				class="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[12px] transition-colors"
				class:text-pool={isActive('/pools')}
				class:text-ink-muted={!isActive('/pools')}
			>
				<MapPin size={20} strokeWidth={1.75} />
				<span class="text-[11px] font-semibold tracking-[0.02em]">Pools</span>
			</a>

			<a
				href={resolve('/profile')}
				class="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[12px] transition-colors"
				class:text-pool={isActive('/profile')}
				class:text-ink-muted={!isActive('/profile')}
			>
				<User size={20} strokeWidth={1.75} />
				<span class="text-[11px] font-semibold tracking-[0.02em]">Profile</span>
			</a>
		</div>
	</nav>

	<QuickLogSheet />
	<ToastStack />
</div>
