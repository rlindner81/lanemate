<script lang="ts">
	import { formatDistanceKm, formatDistanceMeters } from '$lib/domain/pace';
	import type { Pool, PoolType } from '$lib/domain/types';
	import { laneStore } from '$lib/storage/lane-store.svelte';
	import { MapPin, Plus, Thermometer, Waves, X } from 'lucide-svelte';

	let countryFilter = $state<'ALL' | 'DE' | 'CY'>('ALL');
	let showAddPool = $state(false);

	let name = $state('');
	let city = $state('');
	let countryCode = $state('DE');
	let poolType = $state<PoolType>('outdoor_pool');
	let lengthMeters = $state<'25' | '50' | 'open'>('50');
	let notes = $state('');
	let errorText = $state<string | null>(null);

	let filteredPools = $derived(
		laneStore.pools.filter(
			(p) => countryFilter === 'ALL' || p.countryCode === countryFilter
		)
	);

	function statsForPool(pool: Pool) {
		const matches = laneStore.swims.filter((s) => s.poolId === pool.id);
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

	function poolTypeLabel(pool: Pool): string {
		if (pool.poolType === 'open_water') return 'Open Water';
		const prefix = pool.poolType === 'outdoor_pool' ? 'Outdoor' : 'Indoor';
		return pool.lengthMeters ? `${prefix} ${pool.lengthMeters}m` : prefix;
	}

	function handleAddPool(event: SubmitEvent) {
		event.preventDefault();
		errorText = null;
		try {
			laneStore.addPool({
				name: name.trim(),
				city: city.trim(),
				countryCode,
				poolType,
				lengthMeters:
					poolType === 'open_water' || lengthMeters === 'open'
						? null
						: (Number(lengthMeters) as 25 | 50),
				notes: notes.trim() || null
			});
			name = '';
			city = '';
			notes = '';
			showAddPool = false;
		} catch (err) {
			errorText = err instanceof Error ? err.message : 'Please check pool details';
		}
	}
</script>

<div class="space-y-4">
	<div class="flex items-start justify-between gap-3">
		<div>
			<h1 class="text-[22px] leading-[28px] font-bold tracking-[-0.02em] text-ink-primary">
				Poolbook
			</h1>
			<p class="mt-0.5 text-[14px] text-ink-secondary">
				Saved lanes and open-water spots across Germany & Cyprus.
			</p>
		</div>

		<button
			type="button"
			onclick={() => (showAddPool = !showAddPool)}
			class="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-pool-soft px-3.5 text-[13px] font-semibold text-pool transition-colors hover:bg-pool hover:text-white"
		>
			{#if showAddPool}
				<X size={15} strokeWidth={1.75} />
				<span>Close</span>
			{:else}
				<Plus size={15} strokeWidth={2} />
				<span>Add Pool</span>
			{/if}
		</button>
	</div>

	{#if showAddPool}
		<form
			onsubmit={handleAddPool}
			class="space-y-3 rounded-[20px] border border-pool/30 bg-surface p-4"
		>
			<h2 class="text-[15px] font-semibold text-ink-primary">Add a swimming spot</h2>

			<div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
				<input
					type="text"
					required
					maxlength={60}
					bind:value={name}
					placeholder="Pool name (e.g. Thermalbad)"
					class="min-h-[48px] rounded-[14px] border border-border-subtle bg-canvas px-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-pool focus:outline-none"
				/>
				<input
					type="text"
					required
					maxlength={40}
					bind:value={city}
					placeholder="City (e.g. Heidelberg)"
					class="min-h-[48px] rounded-[14px] border border-border-subtle bg-canvas px-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-pool focus:outline-none"
				/>
			</div>

			<div class="grid grid-cols-3 gap-2">
				<select
					bind:value={countryCode}
					class="min-h-[44px] rounded-[12px] border border-border-subtle bg-canvas px-2.5 text-[13px] text-ink-primary"
				>
					<option value="DE">Germany</option>
					<option value="CY">Cyprus</option>
				</select>

				<select
					bind:value={poolType}
					class="min-h-[44px] rounded-[12px] border border-border-subtle bg-canvas px-2.5 text-[13px] text-ink-primary"
				>
					<option value="outdoor_pool">Outdoor</option>
					<option value="indoor_pool">Indoor</option>
					<option value="open_water">Open Water</option>
				</select>

				<select
					bind:value={lengthMeters}
					disabled={poolType === 'open_water'}
					class="min-h-[44px] rounded-[12px] border border-border-subtle bg-canvas px-2.5 text-[13px] text-ink-primary disabled:opacity-50"
				>
					<option value="50">50m</option>
					<option value="25">25m</option>
					<option value="open">Open</option>
				</select>
			</div>

			<input
				type="text"
				maxlength={200}
				bind:value={notes}
				placeholder="Quick tip (e.g. Lane 3 empty after 18:30)"
				class="min-h-[44px] w-full rounded-[14px] border border-border-subtle bg-canvas px-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-pool focus:outline-none"
			/>

			{#if errorText}
				<p class="text-[12px] font-medium text-danger">{errorText}</p>
			{/if}

			<button
				type="submit"
				class="min-h-[48px] w-full rounded-[14px] bg-pool text-[14px] font-semibold text-white hover:bg-pool-hover"
			>
				Save Pool
			</button>
		</form>
	{/if}

	<!-- Country Filter Chips -->
	<div class="flex gap-2">
		{#each [
			{ id: 'ALL', label: 'All Spots' },
			{ id: 'DE', label: 'Germany' },
			{ id: 'CY', label: 'Cyprus' }
		] as tab (tab.id)}
			<button
				type="button"
				onclick={() => (countryFilter = tab.id as 'ALL' | 'DE' | 'CY')}
				class="min-h-[40px] rounded-full border px-3.5 text-[13px] font-semibold transition-colors"
				class:border-pool={countryFilter === tab.id}
				class:bg-pool-soft={countryFilter === tab.id}
				class:text-pool={countryFilter === tab.id}
				class:border-border-subtle={countryFilter !== tab.id}
				class:bg-surface={countryFilter !== tab.id}
				class:text-ink-secondary={countryFilter !== tab.id}
			>
				{tab.label}
			</button>
		{/each}
	</div>

	<!-- Pool Cards -->
	<div class="space-y-3">
		{#each filteredPools as pool (pool.id)}
			{@const stats = statsForPool(pool)}
			<article class="rounded-[20px] border border-border-subtle bg-surface p-4">
				<div class="flex items-start justify-between gap-3">
					<div class="flex items-start gap-2.5">
						<div
							class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px]"
							class:bg-pool-soft={pool.countryCode === 'DE'}
							class:text-pool={pool.countryCode === 'DE'}
							class:bg-buoy-soft={pool.countryCode === 'CY'}
							class:text-buoy={pool.countryCode === 'CY'}
						>
							{#if pool.poolType === 'open_water'}
								<Waves size={18} strokeWidth={1.75} />
							{:else}
								<MapPin size={18} strokeWidth={1.75} />
							{/if}
						</div>
						<div>
							<h2 class="text-[16px] font-semibold text-ink-primary">{pool.name}</h2>
							<p class="text-[13px] text-ink-secondary">
								{pool.city}, {pool.countryCode === 'DE' ? 'Germany' : 'Cyprus'}
							</p>
						</div>
					</div>

					<span class="shrink-0 rounded-full bg-subtle px-2.5 py-1 text-[12px] font-medium text-ink-secondary">
						{poolTypeLabel(pool)}
					</span>
				</div>

				{#if pool.notes}
					<p class="mt-3 text-[14px] leading-[20px] text-ink-secondary">
						{pool.notes}
					</p>
				{/if}

				<div class="mt-3.5 flex flex-wrap items-center gap-4 border-t border-border-subtle pt-3 text-[12px] text-ink-secondary">
					<span>
						<strong class="font-mono text-[13px] tabular-nums text-ink-primary">
							{stats.totalMeters >= 1000
								? formatDistanceKm(stats.totalMeters, 1)
								: formatDistanceMeters(stats.totalMeters)}
						</strong>
						logged
					</span>
					<span>
						<strong class="font-mono text-[13px] tabular-nums text-ink-primary">
							{stats.count}
						</strong>
						{stats.count === 1 ? 'swim' : 'swims'}
					</span>
					{#if stats.avgTemp !== null}
						<span class="inline-flex items-center gap-1">
							<Thermometer size={13} strokeWidth={1.75} class="text-pool" />
							<strong class="font-mono text-[13px] tabular-nums text-ink-primary">
								{stats.avgTemp}°C
							</strong>
							avg water
						</span>
					{/if}
				</div>
			</article>
		{/each}
	</div>
</div>
