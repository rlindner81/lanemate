<script lang="ts">
	import { pacemateStore } from '$lib/storage/pacemate-store.svelte';
	import { CheckCircle2, CloudOff, Sparkles } from 'lucide-svelte';
</script>

{#if pacemateStore.toasts.length > 0}
	<div
		class="pointer-events-none fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-[520px] flex-col items-center gap-2 px-4"
		aria-live="polite"
	>
		{#each pacemateStore.toasts as toast (toast.id)}
			<div
				class="flex items-center gap-2 rounded-full border px-4 py-2.5 text-[13px] font-medium shadow-[var(--shadow-float)] backdrop-blur-md transition-all"
				class:bg-surface={toast.tone === 'default'}
				class:border-border-subtle={toast.tone === 'default'}
				class:text-ink-primary={toast.tone === 'default'}
				class:bg-success-soft={toast.tone === 'success'}
				class:border-success={toast.tone === 'success'}
				class:text-success={toast.tone === 'success'}
				class:bg-warning-soft={toast.tone === 'warning'}
				class:border-warning={toast.tone === 'warning'}
				class:text-warning={toast.tone === 'warning'}
			>
				{#if toast.tone === 'success'}
					<CheckCircle2 size={16} strokeWidth={1.75} class="shrink-0" />
				{:else if toast.tone === 'warning'}
					<CloudOff size={16} strokeWidth={1.75} class="shrink-0" />
				{:else}
					<Sparkles size={16} strokeWidth={1.75} class="shrink-0 text-brand" />
				{/if}
				<span>{toast.text}</span>
			</div>
		{/each}
	</div>
{/if}
