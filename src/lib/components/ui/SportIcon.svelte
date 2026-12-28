<script lang="ts">
	import type { Sport } from '$lib/domain/types';
	import { Bike, Footprints, Waves } from 'lucide-svelte';

	let {
		sport,
		size = 18,
		strokeWidth = 1.75
	}: { sport: Sport; size?: number; strokeWidth?: number } = $props();
</script>

{#if sport === 'swimming'}
	<Waves {size} {strokeWidth} />
{:else if sport === 'running'}
	<Footprints {size} {strokeWidth} />
{:else}
	<Bike {size} {strokeWidth} />
{/if}
