<script lang="ts">
	import { formatRelativeTime } from '$lib/domain/pace';
	import { pacemateStore } from '$lib/storage/pacemate-store.svelte';
	import { BellRing, Check, Send, X } from 'lucide-svelte';

	let showCustomInput = $state(false);
	let customMessage = $state('');

	let sportConfig = $derived(pacemateStore.sportConfig);
	let activePing = $derived(pacemateStore.activePing);
	let pingSender = $derived(
		activePing ? pacemateStore.activeCircle.members[activePing.userId] : null
	);
	let isFromOther = $derived(
		Boolean(activePing && activePing.userId !== pacemateStore.activeMember.id)
	);
	let alreadyAcknowledged = $derived(
		Boolean(activePing && activePing.acknowledgedBy.includes(pacemateStore.activeMember.id))
	);

	function sendPreset(key: string, message: string) {
		pacemateStore.sendPing({ presetKey: key, message });
	}

	function submitCustom(event: SubmitEvent) {
		event.preventDefault();
		const trimmed = customMessage.trim();
		if (!trimmed) return;
		pacemateStore.sendPing({ presetKey: 'custom', message: trimmed });
		customMessage = '';
		showCustomInput = false;
	}
</script>

<section class="space-y-2.5" aria-label="{sportConfig.pingName} nudges">
	{#if activePing && pingSender}
		<div class="flex items-center justify-between gap-3 rounded-[16px] border border-buoy/25 bg-buoy-soft px-3.5 py-3">
			<div class="flex min-w-0 items-center gap-2.5">
				<div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-buoy">
					<BellRing size={16} strokeWidth={1.75} />
				</div>
				<div class="min-w-0">
					<p class="truncate text-[14px] font-medium text-ink-primary">
						<span class="font-semibold">{pingSender.displayName}:</span>
						{activePing.message}
					</p>
					<p class="text-[12px] text-ink-secondary">
						{sportConfig.pingName} · {formatRelativeTime(activePing.createdAt, pacemateStore.now)}
					</p>
				</div>
			</div>

			{#if isFromOther}
				<button
					type="button"
					onclick={() => pacemateStore.acknowledgePing(activePing.id)}
					disabled={alreadyAcknowledged}
					class="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors"
					class:bg-surface={!alreadyAcknowledged}
					class:text-buoy={!alreadyAcknowledged}
					class:hover:bg-buoy={!alreadyAcknowledged}
					class:hover:text-white={!alreadyAcknowledged}
					class:bg-success-soft={alreadyAcknowledged}
					class:text-success={alreadyAcknowledged}
				>
					{#if alreadyAcknowledged}
						<Check size={14} strokeWidth={2} />
						<span>Got it</span>
					{:else}
						<span>{sportConfig.pingBackLabel}</span>
					{/if}
				</button>
			{:else if activePing.acknowledgedBy.length > 0}
				<span class="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface/80 px-2.5 py-1 text-[12px] font-medium text-success">
					<Check size={13} strokeWidth={2} />
					Seen
				</span>
			{/if}
		</div>
	{/if}

	<!-- 1-tap Ping trigger strip -->
	<div class="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
		{#each sportConfig.pingPresets as preset (preset.key)}
			<button
				type="button"
				onclick={() => sendPreset(preset.key, preset.message)}
				class="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-border-subtle bg-surface px-3.5 text-[13px] font-medium text-ink-primary transition-colors hover:border-buoy/50 hover:bg-buoy-soft"
			>
				{preset.shortLabel}
			</button>
		{/each}
		<button
			type="button"
			onclick={() => (showCustomInput = !showCustomInput)}
			class="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-full border border-dashed border-border-subtle bg-transparent px-3.5 text-[13px] font-medium text-ink-secondary transition-colors hover:border-brand hover:text-brand"
		>
			{#if showCustomInput}
				<X size={14} strokeWidth={1.75} />
				<span>Close</span>
			{:else}
				<span>Custom ping…</span>
			{/if}
		</button>
	</div>

	{#if showCustomInput}
		<form onsubmit={submitCustom} class="flex items-center gap-2">
			<input
				type="text"
				bind:value={customMessage}
				maxlength={80}
				placeholder={sportConfig.pingPlaceholder}
				class="min-h-[44px] flex-1 rounded-[14px] border border-border-subtle bg-surface px-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-brand focus:outline-none"
			/>
			<button
				type="submit"
				disabled={!customMessage.trim()}
				class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[14px] bg-buoy px-4 text-[14px] font-semibold text-white transition-opacity disabled:opacity-40"
				aria-label="Send ping"
			>
				<Send size={16} strokeWidth={1.75} />
			</button>
		</form>
	{/if}
</section>
