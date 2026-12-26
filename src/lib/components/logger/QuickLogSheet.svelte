<script lang="ts">
	import {
		formatDistanceMeters,
		formatPacePer100m,
		lanesToMeters,
		metersToLanes
	} from '$lib/domain/pace';
	import { VIBE_OPTIONS, type VibeKey } from '$lib/domain/types';
	import { compressAndStorePhoto } from '$lib/offline/photo-queue';
	import { laneStore } from '$lib/storage/lane-store.svelte';
	import {
		Camera,
		ChevronDown,
		ChevronUp,
		CloudOff,
		Image as ImageIcon,
		X
	} from 'lucide-svelte';

	let selectedPoolId = $state<string | null>(null);
	let inputMode = $state<'lanes' | 'meters'>('lanes');
	let distanceMeters = $state<number>(1500);
	let selectedVibe = $state<VibeKey | null>('smooth');
	let showDetails = $state<boolean>(false);
	let durationMinutes = $state<string>('');
	let waterTempC = $state<string>('');
	let note = $state<string>('');
	let photoFile = $state<File | null>(null);
	let photoPreviewUrl = $state<string | null>(null);
	let isSaving = $state<boolean>(false);
	let errorText = $state<string | null>(null);

	let selectedPool = $derived(
		laneStore.pools.find((p) => p.id === selectedPoolId) ?? null
	);
	let poolLength = $derived<number | null>(selectedPool?.lengthMeters ?? null);
	let effectiveMode = $derived<'lanes' | 'meters'>(
		poolLength ? inputMode : 'meters'
	);
	let lanesCount = $derived<number | null>(
		poolLength ? metersToLanes(distanceMeters, poolLength) : null
	);
	let parsedDuration = $derived(
		durationMinutes.trim() ? Number(durationMinutes) : null
	);
	let livePace = $derived(formatPacePer100m(distanceMeters, parsedDuration));

	// Pre-fill smart defaults from active swimmer's last swim whenever sheet opens
	$effect(() => {
		if (!laneStore.quickLogOpen) return;

		const swimmer = laneStore.activeSwimmer;
		const lastSwim = laneStore.lastSwimFor(swimmer.id);
		const swimmerPools = laneStore.pools.filter(
			(p) => p.countryCode === swimmer.countryCode
		);
		const defaultPool =
			laneStore.pools.find((p) => p.id === lastSwim?.poolId) ??
			swimmerPools[0] ??
			laneStore.pools[0] ??
			null;

		selectedPoolId = defaultPool?.id ?? null;
		distanceMeters =
			lastSwim && lastSwim.distanceMeters <= 5000 ? lastSwim.distanceMeters : 1500;
		inputMode = defaultPool?.lengthMeters ? 'lanes' : 'meters';
		selectedVibe = 'smooth';
		showDetails = false;
		durationMinutes = '';
		waterTempC = lastSwim?.waterTempC ? String(lastSwim.waterTempC) : '';
		note = '';
		clearPhoto();
		errorText = null;
	});

	function selectPool(poolId: string) {
		selectedPoolId = poolId;
		const pool = laneStore.pools.find((p) => p.id === poolId);
		if (!pool?.lengthMeters) {
			inputMode = 'meters';
		}
	}

	function adjustDistance(deltaMeters: number) {
		distanceMeters = Math.max(50, Math.min(50_000, distanceMeters + deltaMeters));
	}

	function adjustLanes(deltaLanes: number) {
		const len = poolLength ?? 50;
		const nextLanes = Math.max(1, (lanesCount ?? 20) + deltaLanes);
		distanceMeters = Math.min(50_000, lanesToMeters(nextLanes, len));
	}

	function handlePhotoChange(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		clearPhoto();
		photoFile = file;
		photoPreviewUrl = URL.createObjectURL(file);
		showDetails = true;
	}

	function clearPhoto() {
		if (photoPreviewUrl) {
			URL.revokeObjectURL(photoPreviewUrl);
		}
		photoPreviewUrl = null;
		photoFile = null;
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		if (isSaving) return;
		errorText = null;
		isSaving = true;

		try {
			const swimId = crypto.randomUUID();
			let photoRef: string | null = null;
			if (photoFile) {
				photoRef = await compressAndStorePhoto(swimId, photoFile);
			}

			const parsedDur = durationMinutes.trim() ? Math.round(Number(durationMinutes)) : null;
			const parsedWater = waterTempC.trim() ? Number(waterTempC) : null;

			laneStore.logSwim(
				{
					poolId: selectedPoolId,
					distanceMeters,
					lanesCount: poolLength ? metersToLanes(distanceMeters, poolLength) : null,
					durationMinutes: parsedDur && parsedDur > 0 ? parsedDur : null,
					waterTempC: parsedWater !== null && !Number.isNaN(parsedWater) ? parsedWater : null,
					vibe: selectedVibe,
					note: note.trim() || null,
					photoRef
				},
				swimId
			);
			clearPhoto();
		} catch (err) {
			errorText = err instanceof Error ? err.message : 'Could not save swim';
		} finally {
			isSaving = false;
		}
	}

	function closeSheet() {
		clearPhoto();
		laneStore.quickLogOpen = false;
	}
</script>

{#if laneStore.quickLogOpen}
	<div
		class="fixed inset-0 z-50 flex items-end justify-center bg-ink-primary/40 backdrop-blur-[2px]"
		role="dialog"
		aria-modal="true"
		aria-label="Log a swim"
	>
		<!-- Backdrop click target -->
		<button
			type="button"
			onclick={closeSheet}
			class="absolute inset-0 cursor-default"
			aria-label="Close swim logger"
		></button>

		<div
			class="animate-sheet-up relative z-10 max-h-[92dvh] w-full max-w-[520px] overflow-y-auto rounded-t-3xl border-t border-border-subtle bg-surface px-4 pt-3 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-[var(--shadow-float)]"
		>
			<!-- Drag handle -->
			<div class="mx-auto mb-3 h-1 w-10 rounded-full bg-border-subtle"></div>

			<div class="flex items-center justify-between">
				<div>
					<h2 class="text-[20px] font-bold tracking-tight text-ink-primary">Log Swim</h2>
					<p class="text-[12px] text-ink-secondary">
						Logging as <span class="font-semibold text-ink-primary">{laneStore.activeSwimmer.displayName}</span>
						{#if laneStore.isOffline}
							<span class="ml-1.5 inline-flex items-center gap-1 text-warning">
								· <CloudOff size={12} strokeWidth={1.75} /> Offline
							</span>
						{/if}
					</p>
				</div>
				<button
					type="button"
					onclick={closeSheet}
					class="inline-flex h-11 w-11 items-center justify-center rounded-full bg-subtle text-ink-secondary transition-colors hover:text-ink-primary"
					aria-label="Close"
				>
					<X size={20} strokeWidth={1.75} />
				</button>
			</div>

			<form onsubmit={handleSubmit} class="mt-4 space-y-4">
				<!-- 1. Pool Selector Strip -->
				<div>
					<p class="mb-2 text-[12px] font-semibold tracking-[0.04em] text-ink-muted uppercase">
						Pool
					</p>
					<div class="no-scrollbar flex gap-2 overflow-x-auto pb-1">
						{#each laneStore.pools as pool (pool.id)}
							{@const active = pool.id === selectedPoolId}
							<button
								type="button"
								onclick={() => selectPool(pool.id)}
								class="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors"
								class:border-pool={active}
								class:bg-pool-soft={active}
								class:text-pool={active}
								class:border-border-subtle={!active}
								class:bg-subtle={!active}
								class:text-ink-secondary={!active}
							>
								<span>{pool.name}</span>
								{#if pool.lengthMeters}
									<span class="font-mono text-[11px] opacity-80">{pool.lengthMeters}m</span>
								{:else}
									<span class="text-[11px] opacity-80">Open</span>
								{/if}
							</button>
						{/each}
					</div>
				</div>

				<!-- 2. Hero Distance Control -->
				<div class="rounded-[18px] border border-border-subtle bg-canvas p-4">
					<div class="flex items-center justify-between">
						<span class="text-[12px] font-semibold tracking-[0.04em] text-ink-muted uppercase">
							Distance
						</span>
						{#if poolLength}
							<div class="inline-flex rounded-full bg-subtle p-0.5">
								<button
									type="button"
									onclick={() => (inputMode = 'lanes')}
									class="min-h-[34px] rounded-full px-3 text-[12px] font-semibold transition-colors"
									class:bg-surface={effectiveMode === 'lanes'}
									class:text-ink-primary={effectiveMode === 'lanes'}
									class:text-ink-secondary={effectiveMode !== 'lanes'}
								>
									Lanes
								</button>
								<button
									type="button"
									onclick={() => (inputMode = 'meters')}
									class="min-h-[34px] rounded-full px-3 text-[12px] font-semibold transition-colors"
									class:bg-surface={effectiveMode === 'meters'}
									class:text-ink-primary={effectiveMode === 'meters'}
									class:text-ink-secondary={effectiveMode !== 'meters'}
								>
									Meters
								</button>
							</div>
						{/if}
					</div>

					<div class="mt-3 text-center">
						<p class="font-mono text-[34px] leading-[38px] font-bold tracking-tight tabular-nums text-ink-primary">
							{formatDistanceMeters(distanceMeters)}
						</p>
						<p class="mt-1 font-mono text-[13px] tabular-nums text-ink-secondary">
							{#if poolLength && lanesCount !== null}
								{lanesCount} × {poolLength}m lanes
							{:else}
								Open water distance
							{/if}
						</p>
					</div>

					<!-- Wet-finger 48px stepper chips -->
					{#if effectiveMode === 'lanes' && poolLength}
						<div class="mt-3.5 grid grid-cols-4 gap-2">
							<button
								type="button"
								onclick={() => adjustLanes(-4)}
								class="min-h-[48px] rounded-[14px] border border-border-subtle bg-surface font-mono text-[14px] font-semibold text-ink-primary transition-colors hover:bg-subtle active:scale-95"
							>
								-4
							</button>
							<button
								type="button"
								onclick={() => adjustLanes(2)}
								class="min-h-[48px] rounded-[14px] border border-border-subtle bg-surface font-mono text-[14px] font-semibold text-pool transition-colors hover:bg-pool-soft active:scale-95"
							>
								+2
							</button>
							<button
								type="button"
								onclick={() => adjustLanes(4)}
								class="min-h-[48px] rounded-[14px] border border-border-subtle bg-surface font-mono text-[14px] font-semibold text-pool transition-colors hover:bg-pool-soft active:scale-95"
							>
								+4
							</button>
							<button
								type="button"
								onclick={() => adjustLanes(10)}
								class="min-h-[48px] rounded-[14px] border border-border-subtle bg-surface font-mono text-[14px] font-semibold text-pool transition-colors hover:bg-pool-soft active:scale-95"
							>
								+10
							</button>
						</div>
					{:else}
						<div class="mt-3.5 grid grid-cols-4 gap-2">
							<button
								type="button"
								onclick={() => adjustDistance(-100)}
								class="min-h-[48px] rounded-[14px] border border-border-subtle bg-surface font-mono text-[14px] font-semibold text-ink-primary transition-colors hover:bg-subtle active:scale-95"
							>
								-100
							</button>
							<button
								type="button"
								onclick={() => adjustDistance(100)}
								class="min-h-[48px] rounded-[14px] border border-border-subtle bg-surface font-mono text-[14px] font-semibold text-pool transition-colors hover:bg-pool-soft active:scale-95"
							>
								+100
							</button>
							<button
								type="button"
								onclick={() => adjustDistance(250)}
								class="min-h-[48px] rounded-[14px] border border-border-subtle bg-surface font-mono text-[14px] font-semibold text-pool transition-colors hover:bg-pool-soft active:scale-95"
							>
								+250
							</button>
							<button
								type="button"
								onclick={() => adjustDistance(500)}
								class="min-h-[48px] rounded-[14px] border border-border-subtle bg-surface font-mono text-[14px] font-semibold text-pool transition-colors hover:bg-pool-soft active:scale-95"
							>
								+500
							</button>
						</div>
					{/if}
				</div>

				<!-- 3. Vibe Pills -->
				<div>
					<p class="mb-2 text-[12px] font-semibold tracking-[0.04em] text-ink-muted uppercase">
						Vibe
					</p>
					<div class="no-scrollbar flex gap-2 overflow-x-auto pb-1">
						{#each VIBE_OPTIONS as vibe (vibe.key)}
							{@const active = selectedVibe === vibe.key}
							<button
								type="button"
								onclick={() => (selectedVibe = active ? null : vibe.key)}
								class="inline-flex min-h-[44px] shrink-0 items-center rounded-full border px-3.5 text-[13px] font-semibold transition-colors"
								class:border-pool={active}
								class:bg-pool-soft={active}
								class:text-pool={active}
								class:border-border-subtle={!active}
								class:bg-subtle={!active}
								class:text-ink-secondary={!active}
							>
								{vibe.label}
							</button>
						{/each}
					</div>
				</div>

				<!-- 4. Optional Expandable Details Row -->
				<div class="rounded-[16px] border border-border-subtle bg-canvas/60">
					<button
						type="button"
						onclick={() => (showDetails = !showDetails)}
						class="flex min-h-[48px] w-full items-center justify-between px-3.5 text-[14px] font-semibold text-ink-secondary"
					>
						<span>
							Add details
							<span class="font-normal text-ink-muted">(duration, water °C, note, photo)</span>
						</span>
						{#if showDetails}
							<ChevronUp size={18} strokeWidth={1.75} />
						{:else}
							<ChevronDown size={18} strokeWidth={1.75} />
						{/if}
					</button>

					{#if showDetails}
						<div class="space-y-3 border-t border-border-subtle p-3.5">
							<div class="grid grid-cols-2 gap-3">
								<label class="block">
									<span class="text-[12px] font-medium text-ink-secondary">
										Duration (min)
										{#if livePace}
											<span class="ml-1 font-mono text-pool">{livePace}</span>
										{/if}
									</span>
									<input
										type="number"
										min="1"
										max="600"
										inputmode="numeric"
										bind:value={durationMinutes}
										placeholder="e.g. 34"
										class="mt-1 min-h-[48px] w-full rounded-[14px] border border-border-subtle bg-surface px-3 font-mono text-[15px] text-ink-primary placeholder:text-ink-muted focus:border-pool focus:outline-none"
									/>
								</label>

								<label class="block">
									<span class="text-[12px] font-medium text-ink-secondary">Water temp (°C)</span>
									<input
										type="number"
										min="0"
										max="40"
										step="0.5"
										inputmode="decimal"
										bind:value={waterTempC}
										placeholder="e.g. 24"
										class="mt-1 min-h-[48px] w-full rounded-[14px] border border-border-subtle bg-surface px-3 font-mono text-[15px] text-ink-primary placeholder:text-ink-muted focus:border-pool focus:outline-none"
									/>
								</label>
							</div>

							<label class="block">
								<span class="text-[12px] font-medium text-ink-secondary">Postcard note</span>
								<textarea
									rows="2"
									maxlength={280}
									bind:value={note}
									placeholder="How was the water today?"
									class="mt-1 w-full rounded-[14px] border border-border-subtle bg-surface px-3 py-2.5 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-pool focus:outline-none"
								></textarea>
							</label>

							<div>
								{#if photoPreviewUrl}
									<div class="relative overflow-hidden rounded-[14px] border border-border-subtle">
										<img
											src={photoPreviewUrl}
											alt="Selected poolside preview"
											class="aspect-[16/10] w-full object-cover"
										/>
										<button
											type="button"
											onclick={clearPhoto}
											class="absolute top-2 right-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-ink-primary/70 text-white"
											aria-label="Remove photo"
										>
											<X size={16} strokeWidth={1.75} />
										</button>
									</div>
								{:else}
									<label class="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-[14px] border border-dashed border-border-subtle bg-surface px-4 text-[14px] font-medium text-ink-secondary transition-colors hover:border-pool hover:text-pool">
										<Camera size={18} strokeWidth={1.75} />
										<span>Attach poolside photo</span>
										<input
											type="file"
											accept="image/*"
											onchange={handlePhotoChange}
											class="hidden"
										/>
									</label>
								{/if}
							</div>
						</div>
					{/if}
				</div>

				{#if errorText}
					<p class="rounded-[12px] bg-danger-soft px-3 py-2 text-[13px] font-medium text-danger">
						{errorText}
					</p>
				{/if}

				<!-- 5. Primary CTA -->
				<button
					type="submit"
					disabled={isSaving}
					class="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[14px] bg-pool text-[16px] font-semibold text-white transition-colors hover:bg-pool-hover active:scale-[0.99] disabled:opacity-60"
				>
					{#if isSaving}
						<ImageIcon size={18} strokeWidth={1.75} />
						<span>Saving postcard…</span>
					{:else if laneStore.isOffline}
						<CloudOff size={18} strokeWidth={1.75} />
						<span>Save Poolside (Offline)</span>
					{:else}
						<span>Post to Lane</span>
					{/if}
				</button>
			</form>
		</div>
	</div>
{/if}
