<script lang="ts">
	import {
		Cloud,
		CloudLightning,
		CloudRain,
		CloudSnow,
		CloudSun,
		Sun,
		Wind
	} from 'lucide-svelte';
	import { getWeatherInfo } from '$lib/domain/weather';

	let { code, size = 15 }: { code: number | null; size?: number } = $props();

	let info = $derived(getWeatherInfo(code));
</script>

{#if info.iconName === 'Sun'}
	<Sun {size} strokeWidth={1.75} class="shrink-0 text-buoy" />
{:else if info.iconName === 'CloudSun'}
	<CloudSun {size} strokeWidth={1.75} class="shrink-0 text-buoy" />
{:else if info.iconName === 'CloudRain'}
	<CloudRain {size} strokeWidth={1.75} class="shrink-0 text-pool" />
{:else if info.iconName === 'CloudSnow'}
	<CloudSnow {size} strokeWidth={1.75} class="shrink-0 text-pool" />
{:else if info.iconName === 'CloudLightning'}
	<CloudLightning {size} strokeWidth={1.75} class="shrink-0 text-warning" />
{:else if info.iconName === 'Wind'}
	<Wind {size} strokeWidth={1.75} class="shrink-0 text-ink-secondary" />
{:else}
	<Cloud {size} strokeWidth={1.75} class="shrink-0 text-ink-secondary" />
{/if}
