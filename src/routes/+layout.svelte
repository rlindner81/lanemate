<script lang="ts">
	import '../app.css';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import QuickLogSheet from '$lib/components/logger/QuickLogSheet.svelte';
	import SportIcon from '$lib/components/ui/SportIcon.svelte';
	import ToastStack from '$lib/components/ui/ToastStack.svelte';
	import { getSportConfig } from '$lib/domain/sports';
	import { pacemateStore } from '$lib/storage/pacemate-store.svelte';
	import { CloudOff, Compass, MapPin, Plus, User, WifiOff } from 'lucide-svelte';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	pacemateStore.init();

	let pathname = $derived(page.url.pathname);
	let activeSport = $derived(pacemateStore.activeSport);
	let sportConfig = $derived(pacemateStore.sportConfig);

	function isActive(href: string): boolean {
		if (href === '/') return pathname === '/';
		return pathname.startsWith(href);
	}
</script>

<div class="min-h-dvh bg-canvas text-ink-primary" data-sport={activeSport}>
	<!-- Top bar with Pacemate brand + 1-tap Circle/Sport switcher -->
	<header class="sticky top-0 z-30 border-b border-border-subtle/80 bg-canvas/90 backdrop-blur-md pt-[env(safe-area-inset-top)]">
		<div class="mx-auto max-w-[520px] px-4 py-2.5 space-y-2">
			<div class="flex items-center justify-between gap-2">
				<a href={resolve('/')} class="flex items-center gap-2 min-w-0">
					<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-brand text-white transition-colors">
						<SportIcon sport={activeSport} size={17} strokeWidth={2} />
					</span>
					<div class="min-w-0">
						<span class="block text-[16px] leading-tight font-bold tracking-tight text-ink-primary">
							Pacemate
						</span>
						<span class="block truncate text-[11px] leading-tight text-ink-muted">
							{pacemateStore.activeCircle.name}
						</span>
					</div>
				</a>

				<div class="flex shrink-0 items-center gap-1.5">
					{#if pacemateStore.isOffline}
						<button
							type="button"
							onclick={() => pacemateStore.setSimulatedOffline(false)}
							title="Offline mode active — click to reconnect"
							class="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-warning-soft px-2.5 text-[11px] font-semibold text-warning"
						>
							<WifiOff size={13} strokeWidth={1.75} />
							<span>Offline</span>
							{#if pacemateStore.pendingSyncCount > 0}
								<span class="font-mono">({pacemateStore.pendingSyncCount})</span>
							{/if}
						</button>
					{/if}

					<!-- 1-tap Sport / Circle Switcher -->
					<div
						class="inline-flex rounded-full border border-border-subtle bg-surface p-0.5"
						role="tablist"
						aria-label="Switch sport circle"
					>
						{#each pacemateStore.circles as circle (circle.id)}
							{@const active = circle.id === pacemateStore.activeCircle.id}
							{@const cfg = getSportConfig(circle.sport)}
							<button
								type="button"
								role="tab"
								aria-selected={active}
								onclick={() => pacemateStore.switchCircle(circle.id)}
								class="inline-flex min-h-[32px] items-center gap-1 rounded-full px-2.5 text-[12px] font-semibold transition-colors"
								class:bg-swim-soft={active && circle.sport === 'swimming'}
								class:text-swim={active && circle.sport === 'swimming'}
								class:bg-run-soft={active && circle.sport === 'running'}
								class:text-run={active && circle.sport === 'running'}
								class:bg-ride-soft={active && circle.sport === 'cycling'}
								class:text-ride={active && circle.sport === 'cycling'}
								class:text-ink-muted={!active}
							>
								<SportIcon sport={circle.sport} size={13} strokeWidth={2} />
								<span>{cfg.shortLabel}</span>
							</button>
						{/each}
					</div>
				</div>
			</div>
		</div>
	</header>

	{#if pacemateStore.isOffline}
		<div class="mx-auto max-w-[520px] px-4 pt-3">
			<div class="flex items-center justify-between gap-2 rounded-[14px] border border-warning/30 bg-warning-soft px-3.5 py-2 text-[12px] text-warning">
				<span class="inline-flex items-center gap-1.5 font-medium">
					<CloudOff size={14} strokeWidth={1.75} />
					{sportConfig.offlineBanner}
				</span>
				<button
					type="button"
					onclick={() => pacemateStore.setSimulatedOffline(false)}
					class="font-semibold underline"
				>
					Go online
				</button>
			</div>
		</div>
	{/if}

	<!-- Main mobile-first reading column -->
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
				class:text-brand={isActive('/')}
				class:text-ink-muted={!isActive('/')}
			>
				<SportIcon sport={activeSport} size={20} strokeWidth={1.75} />
				<span class="text-[11px] font-semibold tracking-[0.02em]">Circle</span>
			</a>

			<a
				href={resolve('/goals')}
				class="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[12px] transition-colors"
				class:text-brand={isActive('/goals')}
				class:text-ink-muted={!isActive('/goals')}
			>
				<Compass size={20} strokeWidth={1.75} />
				<span class="text-[11px] font-semibold tracking-[0.02em]">Goals</span>
			</a>

			<!-- Central elevated Quick-Log button -->
			<div class="flex justify-center">
				<button
					type="button"
					onclick={() => (pacemateStore.quickLogOpen = true)}
					class="flex h-[52px] w-[52px] -translate-y-2.5 items-center justify-center rounded-full bg-brand text-white shadow-[var(--shadow-float)] transition-all hover:bg-brand-hover active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
					aria-label={sportConfig.actionTitle}
				>
					<Plus size={24} strokeWidth={2.25} />
				</button>
			</div>

			<a
				href={resolve('/pools')}
				class="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[12px] transition-colors"
				class:text-brand={isActive('/pools')}
				class:text-ink-muted={!isActive('/pools')}
			>
				<MapPin size={20} strokeWidth={1.75} />
				<span class="text-[11px] font-semibold tracking-[0.02em]">
					{sportConfig.spotsTabLabel}
				</span>
			</a>

			<a
				href={resolve('/profile')}
				class="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[12px] transition-colors"
				class:text-brand={isActive('/profile')}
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
