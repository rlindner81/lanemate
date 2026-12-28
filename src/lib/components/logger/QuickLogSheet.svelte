<script lang="ts">
	import {
		formatDistanceForSport,
		formatPerformanceMetric,
		lanesToMeters,
		metersToLanes
	} from '$lib/domain/pace';
	import { compressAndStorePhoto } from '$lib/offline/photo-queue';
	import { pacemateStore } from '$lib/storage/pacemate-store.svelte';
	import {
		Camera,
		ChevronDown,
		ChevronUp,
		CloudOff,
		Image as ImageIcon,
		X
	} from 'lucide-svelte';

	let selectedSpotId = $state<string | null>(null);
	let swimInputMode = $state<'lanes' | 'meters'>('lanes');
	let distanceMeters = $state<number>(1500);
	let selectedVibe = $state<string | null>(null);
	let showDetails = $state<boolean>(false);
	let durationMinutes = $state<string>('');
	let waterTempC = $state<string>('');
	let elevationGainMeters = $state<string>('');
	let note = $state<string>('');
	let photoFile = $state<File | null>(null);
	let photoPreviewUrl = $state<string | null>(null);
	let isSaving = $state<boolean>(false);
	let errorText = $state<string | null>(null);

	let sport = $derived(pacemateStore.activeSport);
	let sportConfig = $derived(pacemateStore.sportConfig);
	let isSwimming = $derived(sport === 'swimming');

	let selectedSpot = $derived(
		pacemateStore.circleSpots.find((s) => s.id === selectedSpotId) ?? null
	);
	let poolLength = $derived<number | null>(
		isSwimming ? (selectedSpot?.lengthMeters ?? null) : null
	);
	let effectiveSwimMode = $derived<'lanes' | 'meters'>(
		poolLength ? swimInputMode : 'meters'
	);
	let lanesCount = $derived<number | null>(
		poolLength ? metersToLanes(distanceMeters, poolLength) : null
	);
	let parsedDuration = $derived(
		durationMinutes.trim() ? Number(durationMinutes) : null
	);
	let livePerformance = $derived(
		formatPerformanceMetric(sport, distanceMeters, parsedDuration)
	);

	// Pre-fill smart defaults from active member's last session in the current circle
	$effect(() => {
		if (!pacemateStore.quickLogOpen) return;

		const member = pacemateStore.activeMember;
		const cfg = pacemateStore.sportConfig;
		const lastSession = pacemateStore.lastSessionFor(member.id);
		const memberSpots = pacemateStore.circleSpots.filter(
			(s) => s.city.toLowerCase() === member.homeCity.toLowerCase()
		);
		const defaultSpot =
			pacemateStore.circleSpots.find((s) => s.id === lastSession?.spotId) ??
			memberSpots[0] ??
			pacemateStore.circleSpots[0] ??
			null;

		selectedSpotId = defaultSpot?.id ?? null;

		if (lastSession && lastSession.distanceMeters <= cfg.maxDistanceMeters / 2) {
			distanceMeters = lastSession.distanceMeters;
		} else if (defaultSpot?.defaultDistanceMeters) {
			distanceMeters = defaultSpot.defaultDistanceMeters;
		} else {
			distanceMeters = cfg.defaultDistanceMeters;
		}

		swimInputMode = defaultSpot?.lengthMeters ? 'lanes' : 'meters';
		selectedVibe = cfg.vibes[0]?.key ?? null;
		showDetails = false;
		durationMinutes = '';
		waterTempC =
			cfg.id === 'swimming' && lastSession?.waterTempC ? String(lastSession.waterTempC) : '';
		elevationGainMeters =
			cfg.id !== 'swimming' && defaultSpot?.elevationGainMeters
				? String(defaultSpot.elevationGainMeters)
				: '';
		note = '';
		clearPhoto();
		errorText = null;
	});

	function selectSpot(spotId: string) {
		selectedSpotId = spotId;
		const spot = pacemateStore.circleSpots.find((s) => s.id === spotId);
		if (!spot) return;

		if (isSwimming) {
			if (!spot.lengthMeters) {
				swimInputMode = 'meters';
			}
		} else {
			if (spot.defaultDistanceMeters) {
				distanceMeters = spot.defaultDistanceMeters;
			}
			if (spot.elevationGainMeters !== null) {
				elevationGainMeters = String(spot.elevationGainMeters);
			}
		}
	}

	function adjustDistance(deltaMeters: number) {
		distanceMeters = Math.max(
			sportConfig.minDistanceMeters,
			Math.min(sportConfig.maxDistanceMeters, distanceMeters + deltaMeters)
		);
	}

	function adjustLanes(deltaLanes: number) {
		const len = poolLength ?? 50;
		const nextLanes = Math.max(1, (lanesCount ?? 20) + deltaLanes);
		distanceMeters = Math.min(sportConfig.maxDistanceMeters, lanesToMeters(nextLanes, len));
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
			const sessionId = crypto.randomUUID();
			let photoRef: string | null = null;
			if (photoFile) {
				photoRef = await compressAndStorePhoto(sessionId, photoFile);
			}

			const parsedDur = durationMinutes.trim() ? Math.round(Number(durationMinutes)) : null;
			const parsedWater = isSwimming && waterTempC.trim() ? Number(waterTempC) : null;
			const parsedElev =
				!isSwimming && elevationGainMeters.trim()
					? Math.round(Number(elevationGainMeters))
					: null;

			pacemateStore.logSession(
				{
					sport,
					spotId: selectedSpotId,
					distanceMeters,
					lanesCount: isSwimming && poolLength ? metersToLanes(distanceMeters, poolLength) : null,
					durationMinutes: parsedDur && parsedDur > 0 ? parsedDur : null,
					waterTempC: parsedWater !== null && !Number.isNaN(parsedWater) ? parsedWater : null,
					elevationGainMeters:
						parsedElev !== null && !Number.isNaN(parsedElev) && parsedElev >= 0
							? parsedElev
							: null,
					vibe: selectedVibe,
					note: note.trim() || null,
					photoRef
				},
				sessionId
			);
			clearPhoto();
		} catch (err) {
			errorText = err instanceof Error ? err.message : 'Could not save session';
		} finally {
			isSaving = false;
		}
	}

	function closeSheet() {
		clearPhoto();
		pacemateStore.quickLogOpen = false;
	}
</script>

{#if pacemateStore.quickLogOpen}
	<div
		class="fixed inset-0 z-50 flex items-end justify-center bg-ink-primary/40 backdrop-blur-[2px]"
		role="dialog"
		aria-modal="true"
		aria-label={sportConfig.actionTitle}
	>
		<!-- Backdrop click target -->
		<button
			type="button"
			onclick={closeSheet}
			class="absolute inset-0 cursor-default"
			aria-label="Close session logger"
		></button>

		<div
			class="animate-sheet-up relative z-10 max-h-[92dvh] w-full max-w-[520px] overflow-y-auto rounded-t-3xl border-t border-border-subtle bg-surface px-4 pt-3 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-[var(--shadow-float)]"
		>
			<!-- Drag handle -->
			<div class="mx-auto mb-3 h-1 w-10 rounded-full bg-border-subtle"></div>

			<div class="flex items-center justify-between">
				<div>
					<h2 class="text-[20px] font-bold tracking-tight text-ink-primary">
						{sportConfig.actionTitle}
					</h2>
					<p class="text-[12px] text-ink-secondary">
						Logging as
						<span class="font-semibold text-ink-primary">
							{pacemateStore.activeMember.displayName}
						</span>
						· {pacemateStore.activeCircle.name}
						{#if pacemateStore.isOffline}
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
				<!-- 1. Spot / Route Selector Strip -->
				<div>
					<p class="mb-2 text-[12px] font-semibold tracking-[0.04em] text-ink-muted uppercase">
						{sportConfig.spotNoun}
					</p>
					<div class="no-scrollbar flex gap-2 overflow-x-auto pb-1">
						{#each pacemateStore.circleSpots as spot (spot.id)}
							{@const active = spot.id === selectedSpotId}
							<button
								type="button"
								onclick={() => selectSpot(spot.id)}
								class="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors"
								class:border-brand={active}
								class:bg-brand-soft={active}
								class:text-brand={active}
								class:border-border-subtle={!active}
								class:bg-subtle={!active}
								class:text-ink-secondary={!active}
							>
								<span>{spot.name}</span>
								{#if isSwimming}
									{#if spot.lengthMeters}
										<span class="font-mono text-[11px] opacity-80">{spot.lengthMeters}m</span>
									{:else}
										<span class="text-[11px] opacity-80">Open</span>
									{/if}
								{:else if spot.defaultDistanceMeters}
									<span class="font-mono text-[11px] opacity-80">
										{formatDistanceForSport(spot.defaultDistanceMeters, sport)}
									</span>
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
						{#if isSwimming && poolLength}
							<div class="inline-flex rounded-full bg-subtle p-0.5">
								<button
									type="button"
									onclick={() => (swimInputMode = 'lanes')}
									class="min-h-[34px] rounded-full px-3 text-[12px] font-semibold transition-colors"
									class:bg-surface={effectiveSwimMode === 'lanes'}
									class:text-ink-primary={effectiveSwimMode === 'lanes'}
									class:text-ink-secondary={effectiveSwimMode !== 'lanes'}
								>
									Lanes
								</button>
								<button
									type="button"
									onclick={() => (swimInputMode = 'meters')}
									class="min-h-[34px] rounded-full px-3 text-[12px] font-semibold transition-colors"
									class:bg-surface={effectiveSwimMode === 'meters'}
									class:text-ink-primary={effectiveSwimMode === 'meters'}
									class:text-ink-secondary={effectiveSwimMode !== 'meters'}
								>
									Meters
								</button>
							</div>
						{:else if !isSwimming}
							<div class="flex items-center gap-1">
								{#each sportConfig.quickDistancePresetsMeters as preset (preset.meters)}
									<button
										type="button"
										onclick={() => (distanceMeters = preset.meters)}
										class="min-h-[30px] rounded-full px-2.5 font-mono text-[11px] font-semibold transition-colors"
										class:bg-brand-soft={distanceMeters === preset.meters}
										class:text-brand={distanceMeters === preset.meters}
										class:bg-subtle={distanceMeters !== preset.meters}
										class:text-ink-secondary={distanceMeters !== preset.meters}
									>
										{preset.label}
									</button>
								{/each}
							</div>
						{/if}
					</div>

					<div class="mt-3 text-center">
						<p class="font-mono text-[34px] leading-[38px] font-bold tracking-tight tabular-nums text-ink-primary">
							{formatDistanceForSport(distanceMeters, sport)}
						</p>
						<p class="mt-1 font-mono text-[13px] tabular-nums text-ink-secondary">
							{#if isSwimming}
								{#if poolLength && lanesCount !== null}
									{lanesCount} × {poolLength}m lanes
								{:else}
									Open water distance
								{/if}
							{:else if selectedSpot}
								{selectedSpot.city} · {selectedSpot.name}
							{:else}
								{pacemateStore.activeMember.homeCity}
							{/if}
						</p>
					</div>

					<!-- Thumb-friendly 48px stepper chips -->
					{#if isSwimming && effectiveSwimMode === 'lanes' && poolLength}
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
								class="min-h-[48px] rounded-[14px] border border-border-subtle bg-surface font-mono text-[14px] font-semibold text-brand transition-colors hover:bg-brand-soft active:scale-95"
							>
								+2
							</button>
							<button
								type="button"
								onclick={() => adjustLanes(4)}
								class="min-h-[48px] rounded-[14px] border border-border-subtle bg-surface font-mono text-[14px] font-semibold text-brand transition-colors hover:bg-brand-soft active:scale-95"
							>
								+4
							</button>
							<button
								type="button"
								onclick={() => adjustLanes(10)}
								class="min-h-[48px] rounded-[14px] border border-border-subtle bg-surface font-mono text-[14px] font-semibold text-brand transition-colors hover:bg-brand-soft active:scale-95"
							>
								+10
							</button>
						</div>
					{:else}
						<div class="mt-3.5 grid grid-cols-4 gap-2">
							{#each sportConfig.stepperDeltasMeters as step (step.label)}
								<button
									type="button"
									onclick={() => adjustDistance(step.delta)}
									class="min-h-[48px] rounded-[14px] border border-border-subtle bg-surface font-mono text-[14px] font-semibold transition-colors active:scale-95"
									class:text-ink-primary={step.delta < 0}
									class:hover:bg-subtle={step.delta < 0}
									class:text-brand={step.delta > 0}
									class:hover:bg-brand-soft={step.delta > 0}
								>
									{step.label}
								</button>
							{/each}
						</div>
					{/if}
				</div>

				<!-- 3. Vibe Pills -->
				<div>
					<p class="mb-2 text-[12px] font-semibold tracking-[0.04em] text-ink-muted uppercase">
						Vibe
					</p>
					<div class="no-scrollbar flex gap-2 overflow-x-auto pb-1">
						{#each sportConfig.vibes as vibe (vibe.key)}
							{@const active = selectedVibe === vibe.key}
							<button
								type="button"
								onclick={() => (selectedVibe = active ? null : vibe.key)}
								class="inline-flex min-h-[44px] shrink-0 items-center rounded-full border px-3.5 text-[13px] font-semibold transition-colors"
								class:border-brand={active}
								class:bg-brand-soft={active}
								class:text-brand={active}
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
							<span class="font-normal text-ink-muted">
								({isSwimming ? 'duration, water °C' : 'duration, elevation'}, note, photo)
							</span>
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
										{#if livePerformance}
											<span class="ml-1 font-mono text-brand">{livePerformance}</span>
										{/if}
									</span>
									<input
										type="number"
										min="1"
										max="1440"
										inputmode="numeric"
										bind:value={durationMinutes}
										placeholder={isSwimming ? 'e.g. 34' : sport === 'running' ? 'e.g. 48' : 'e.g. 105'}
										class="mt-1 min-h-[48px] w-full rounded-[14px] border border-border-subtle bg-surface px-3 font-mono text-[15px] text-ink-primary placeholder:text-ink-muted focus:border-brand focus:outline-none"
									/>
								</label>

								{#if isSwimming}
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
											class="mt-1 min-h-[48px] w-full rounded-[14px] border border-border-subtle bg-surface px-3 font-mono text-[15px] text-ink-primary placeholder:text-ink-muted focus:border-brand focus:outline-none"
										/>
									</label>
								{:else}
									<label class="block">
										<span class="text-[12px] font-medium text-ink-secondary">
											Elevation gain (m)
										</span>
										<input
											type="number"
											min="0"
											max="10000"
											inputmode="numeric"
											bind:value={elevationGainMeters}
											placeholder={sport === 'running' ? 'e.g. 60' : 'e.g. 480'}
											class="mt-1 min-h-[48px] w-full rounded-[14px] border border-border-subtle bg-surface px-3 font-mono text-[15px] text-ink-primary placeholder:text-ink-muted focus:border-brand focus:outline-none"
										/>
									</label>
								{/if}
							</div>

							<label class="block">
								<span class="text-[12px] font-medium text-ink-secondary">Postcard note</span>
								<textarea
									rows="2"
									maxlength={280}
									bind:value={note}
									placeholder={sportConfig.notePlaceholder}
									class="mt-1 w-full rounded-[14px] border border-border-subtle bg-surface px-3 py-2.5 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-brand focus:outline-none"
								></textarea>
							</label>

							<div>
								{#if photoPreviewUrl}
									<div class="relative overflow-hidden rounded-[14px] border border-border-subtle">
										<img
											src={photoPreviewUrl}
											alt="Selected postcard preview"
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
									<label class="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-[14px] border border-dashed border-border-subtle bg-surface px-4 text-[14px] font-medium text-ink-secondary transition-colors hover:border-brand hover:text-brand">
										<Camera size={18} strokeWidth={1.75} />
										<span>{sportConfig.photoLabel}</span>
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
					class="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[14px] bg-brand text-[16px] font-semibold text-white transition-colors hover:bg-brand-hover active:scale-[0.99] disabled:opacity-60"
				>
					{#if isSaving}
						<ImageIcon size={18} strokeWidth={1.75} />
						<span>Saving postcard…</span>
					{:else if pacemateStore.isOffline}
						<CloudOff size={18} strokeWidth={1.75} />
						<span>{sportConfig.offlineCta}</span>
					{:else}
						<span>Post to Circle</span>
					{/if}
				</button>
			</form>
		</div>
	</div>
{/if}
