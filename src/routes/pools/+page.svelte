<script lang="ts">
	import SportIcon from '$lib/components/ui/SportIcon.svelte';
	import { formatDistanceForSport, formatDistanceKm } from '$lib/domain/pace';
	import { getSpotTypeLabel } from '$lib/domain/sports';
	import type { Spot, SpotType } from '$lib/domain/types';
	import { pacemateStore } from '$lib/storage/pacemate-store.svelte';
	import { MapPin, Mountain, Plus, Thermometer, X } from 'lucide-svelte';

	let cityFilter = $state<string>('ALL');
	let showAddSpot = $state(false);

	let name = $state('');
	let city = $state('');
	let countryCode = $state('DE');
	let spotType = $state<SpotType>('outdoor_pool');
	let lengthMeters = $state<'25' | '50' | 'open'>('50');
	let defaultDistanceKm = $state('');
	let elevationGain = $state('');
	let notes = $state('');
	let errorText = $state<string | null>(null);

	let sport = $derived(pacemateStore.activeSport);
	let sportConfig = $derived(pacemateStore.sportConfig);
	let isSwimming = $derived(sport === 'swimming');

	// Reset city filter & default spotType whenever active circle/sport changes
	$effect(() => {
		cityFilter = 'ALL';
		spotType = sportConfig.spotTypes[0].value;
	});

	let uniqueCities = $derived(
		Array.from(new Set(pacemateStore.circleSpots.map((s) => s.city)))
	);

	let filteredSpots = $derived(
		pacemateStore.circleSpots.filter((s) => cityFilter === 'ALL' || s.city === cityFilter)
	);

	function statsForSpot(spot: Spot) {
		const matches = pacemateStore.circleSessions.filter((s) => s.spotId === spot.id);
		const totalMeters = matches.reduce((sum, s) => sum + s.distanceMeters, 0);
		const temps = matches
			.map((s) => s.waterTempC)
			.filter((t): t is number => t !== null);
		const avgTemp =
			temps.length > 0
				? Math.round((temps.reduce((a, b) => a + b, 0) / temps.length) * 10) / 10
				: null;

		return {
			count: matches.length,
			totalMeters,
			avgTemp
		};
	}

	function countryName(code: string): string {
		if (code === 'DE') return 'Germany';
		if (code === 'CY') return 'Cyprus';
		if (code === 'NL') return 'Netherlands';
		return code;
	}

	function handleAddSpot(event: SubmitEvent) {
		event.preventDefault();
		errorText = null;
		try {
			const parsedDistMeters =
				!isSwimming && defaultDistanceKm.trim()
					? Math.round(Number(defaultDistanceKm) * 1000)
					: null;
			const parsedElev =
				!isSwimming && elevationGain.trim() ? Math.round(Number(elevationGain)) : null;

			pacemateStore.addSpot({
				sport,
				name: name.trim(),
				city: city.trim(),
				countryCode,
				spotType,
				lengthMeters:
					isSwimming && spotType !== 'open_water' && lengthMeters !== 'open'
						? (Number(lengthMeters) as 25 | 50)
						: null,
				defaultDistanceMeters: parsedDistMeters,
				elevationGainMeters: parsedElev,
				notes: notes.trim() || null
			});
			name = '';
			city = '';
			defaultDistanceKm = '';
			elevationGain = '';
			notes = '';
			showAddSpot = false;
		} catch (err) {
			errorText = err instanceof Error ? err.message : 'Please check spot details';
		}
	}
</script>

<div class="space-y-4">
	<div class="flex items-start justify-between gap-3">
		<div>
			<h1 class="text-[22px] leading-[28px] font-bold tracking-[-0.02em] text-ink-primary">
				{sportConfig.spotbookTitle}
			</h1>
			<p class="mt-0.5 text-[14px] text-ink-secondary">
				{sportConfig.spotbookSubtitle}
			</p>
		</div>

		<button
			type="button"
			onclick={() => (showAddSpot = !showAddSpot)}
			class="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-brand-soft px-3.5 text-[13px] font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
		>
			{#if showAddSpot}
				<X size={15} strokeWidth={1.75} />
				<span>Close</span>
			{:else}
				<Plus size={15} strokeWidth={2} />
				<span>Add {sportConfig.spotNoun}</span>
			{/if}
		</button>
	</div>

	{#if showAddSpot}
		<form
			onsubmit={handleAddSpot}
			class="space-y-3 rounded-[20px] border border-brand/30 bg-surface p-4"
		>
			<h2 class="text-[15px] font-semibold text-ink-primary">
				Add a {sportConfig.label.toLowerCase()} {sportConfig.spotNoun}
			</h2>

			<div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
				<input
					type="text"
					required
					maxlength={60}
					bind:value={name}
					placeholder={isSwimming
						? 'Pool name (e.g. Thermalbad)'
						: sport === 'running'
							? 'Route name (e.g. Philosophenweg)'
							: 'Route name (e.g. Kraichgau Loop)'}
					class="min-h-[48px] rounded-[14px] border border-border-subtle bg-canvas px-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-brand focus:outline-none"
				/>
				<input
					type="text"
					required
					maxlength={40}
					bind:value={city}
					placeholder="City (e.g. Heidelberg)"
					class="min-h-[48px] rounded-[14px] border border-border-subtle bg-canvas px-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-brand focus:outline-none"
				/>
			</div>

			<div class="grid grid-cols-3 gap-2">
				<select
					bind:value={countryCode}
					class="min-h-[44px] rounded-[12px] border border-border-subtle bg-canvas px-2.5 text-[13px] text-ink-primary"
				>
					<option value="DE">Germany</option>
					<option value="CY">Cyprus</option>
					<option value="NL">Netherlands</option>
				</select>

				<select
					bind:value={spotType}
					class="min-h-[44px] rounded-[12px] border border-border-subtle bg-canvas px-2.5 text-[13px] text-ink-primary"
				>
					{#each sportConfig.spotTypes as opt (opt.value)}
						<option value={opt.value}>{opt.label}</option>
					{/each}
				</select>

				{#if isSwimming}
					<select
						bind:value={lengthMeters}
						disabled={spotType === 'open_water'}
						class="min-h-[44px] rounded-[12px] border border-border-subtle bg-canvas px-2.5 text-[13px] text-ink-primary disabled:opacity-50"
					>
						<option value="50">50m</option>
						<option value="25">25m</option>
						<option value="open">Open</option>
					</select>
				{:else}
					<input
						type="number"
						step="0.5"
						min="1"
						max="300"
						bind:value={defaultDistanceKm}
						placeholder="km"
						class="min-h-[44px] rounded-[12px] border border-border-subtle bg-canvas px-2.5 font-mono text-[13px] text-ink-primary placeholder:text-ink-muted"
					/>
				{/if}
			</div>

			{#if !isSwimming}
				<input
					type="number"
					min="0"
					max="6000"
					bind:value={elevationGain}
					placeholder="Typical elevation gain in meters (optional)"
					class="min-h-[44px] w-full rounded-[14px] border border-border-subtle bg-canvas px-3.5 font-mono text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-brand focus:outline-none"
				/>
			{/if}

			<input
				type="text"
				maxlength={200}
				bind:value={notes}
				placeholder="Quick tip (surface, best time of day, café stop…)"
				class="min-h-[44px] w-full rounded-[14px] border border-border-subtle bg-canvas px-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-brand focus:outline-none"
			/>

			{#if errorText}
				<p class="text-[12px] font-medium text-danger">{errorText}</p>
			{/if}

			<button
				type="submit"
				class="min-h-[48px] w-full rounded-[14px] bg-brand text-[14px] font-semibold text-white hover:bg-brand-hover"
			>
				Save {sportConfig.spotNoun}
			</button>
		</form>
	{/if}

	<!-- City Filter Chips -->
	<div class="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
		<button
			type="button"
			onclick={() => (cityFilter = 'ALL')}
			class="min-h-[40px] shrink-0 rounded-full border px-3.5 text-[13px] font-semibold transition-colors"
			class:border-brand={cityFilter === 'ALL'}
			class:bg-brand-soft={cityFilter === 'ALL'}
			class:text-brand={cityFilter === 'ALL'}
			class:border-border-subtle={cityFilter !== 'ALL'}
			class:bg-surface={cityFilter !== 'ALL'}
			class:text-ink-secondary={cityFilter !== 'ALL'}
		>
			All Cities
		</button>
		{#each uniqueCities as cityName (cityName)}
			<button
				type="button"
				onclick={() => (cityFilter = cityName)}
				class="min-h-[40px] shrink-0 rounded-full border px-3.5 text-[13px] font-semibold transition-colors"
				class:border-brand={cityFilter === cityName}
				class:bg-brand-soft={cityFilter === cityName}
				class:text-brand={cityFilter === cityName}
				class:border-border-subtle={cityFilter !== cityName}
				class:bg-surface={cityFilter !== cityName}
				class:text-ink-secondary={cityFilter !== cityName}
			>
				{cityName}
			</button>
		{/each}
	</div>

	<!-- Spot Cards -->
	<div class="space-y-3">
		{#each filteredSpots as spot (spot.id)}
			{@const stats = statsForSpot(spot)}
			<article class="rounded-[20px] border border-border-subtle bg-surface p-4">
				<div class="flex items-start justify-between gap-3">
					<div class="flex items-start gap-2.5">
						<div class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-brand-soft text-brand">
							{#if spot.spotType === 'open_water' || !isSwimming}
								<SportIcon {sport} size={18} strokeWidth={1.75} />
							{:else}
								<MapPin size={18} strokeWidth={1.75} />
							{/if}
						</div>
						<div>
							<h2 class="text-[16px] font-semibold text-ink-primary">{spot.name}</h2>
							<p class="text-[13px] text-ink-secondary">
								{spot.city}, {countryName(spot.countryCode)}
							</p>
						</div>
					</div>

					<span class="shrink-0 rounded-full bg-subtle px-2.5 py-1 text-[12px] font-medium text-ink-secondary">
						{getSpotTypeLabel(spot.sport, spot.spotType, spot.lengthMeters)}
					</span>
				</div>

				{#if spot.notes}
					<p class="mt-3 text-[14px] leading-[20px] text-ink-secondary">
						{spot.notes}
					</p>
				{/if}

				<div class="mt-3.5 flex flex-wrap items-center gap-4 border-t border-border-subtle pt-3 text-[12px] text-ink-secondary">
					<span>
						<strong class="font-mono text-[13px] tabular-nums text-ink-primary">
							{stats.totalMeters >= 1000
								? formatDistanceKm(stats.totalMeters, 1)
								: formatDistanceForSport(stats.totalMeters, spot.sport)}
						</strong>
						logged
					</span>
					<span>
						<strong class="font-mono text-[13px] tabular-nums text-ink-primary">
							{stats.count}
						</strong>
						{stats.count === 1 ? sportConfig.noun : sportConfig.nounPlural}
					</span>
					{#if isSwimming && stats.avgTemp !== null}
						<span class="inline-flex items-center gap-1">
							<Thermometer size={13} strokeWidth={1.75} class="text-brand" />
							<strong class="font-mono text-[13px] tabular-nums text-ink-primary">
								{stats.avgTemp}°C
							</strong>
							avg water
						</span>
					{/if}
					{#if !isSwimming && spot.elevationGainMeters}
						<span class="inline-flex items-center gap-1">
							<Mountain size={13} strokeWidth={1.75} class="text-brand" />
							<strong class="font-mono text-[13px] tabular-nums text-ink-primary">
								+{spot.elevationGainMeters} m
							</strong>
							typical
						</span>
					{/if}
				</div>
			</article>
		{/each}
	</div>
</div>
