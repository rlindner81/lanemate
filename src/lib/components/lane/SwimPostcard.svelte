<script lang="ts">
	import WeatherIcon from '$lib/components/ui/WeatherIcon.svelte';
	import {
		formatDistanceForSport,
		formatPerformanceMetric,
		formatRelativeTime
	} from '$lib/domain/pace';
	import { getSportConfig } from '$lib/domain/sports';
	import type { MemberAccentKey, Session } from '$lib/domain/types';
	import { isIdbPhotoRef, loadPhotoObjectUrl } from '$lib/offline/photo-queue';
	import { pacemateStore } from '$lib/storage/pacemate-store.svelte';
	import {
		CloudOff,
		MessageCircle,
		Mountain,
		Plus,
		Send,
		Thermometer,
		Trash2
	} from 'lucide-svelte';

	let { session }: { session: Session } = $props();

	let showReactionPicker = $state(false);
	let showComments = $state(false);
	let commentDraft = $state('');
	let resolvedPhotoUrl = $state<string | null>(null);

	let sportConfig = $derived(getSportConfig(session.sport));
	let member = $derived(pacemateStore.activeCircle.members[session.userId]);
	let isOwnSession = $derived(session.userId === pacemateStore.activeMember.id);
	let perfLabel = $derived(
		formatPerformanceMetric(session.sport, session.distanceMeters, session.durationMinutes)
	);
	let vibeLabel = $derived(
		sportConfig.vibes.find((v) => v.key === session.vibe)?.label ?? null
	);
	let activeReactions = $derived(
		Object.entries(session.reactions).filter(([, users]) => users.length > 0)
	);

	function avatarBg(accent: MemberAccentKey | undefined): string {
		if (accent === 'b') return 'bg-member-b';
		if (accent === 'c') return 'bg-member-c';
		if (accent === 'd') return 'bg-member-d';
		return 'bg-member-a';
	}

	$effect(() => {
		const ref = session.photoRef;
		let revokedUrl: string | null = null;
		let cancelled = false;

		if (!ref) {
			resolvedPhotoUrl = null;
			return;
		}

		loadPhotoObjectUrl(ref).then((url) => {
			if (cancelled) {
				if (url && isIdbPhotoRef(ref)) URL.revokeObjectURL(url);
				return;
			}
			resolvedPhotoUrl = url;
			if (url && isIdbPhotoRef(ref)) {
				revokedUrl = url;
			}
		});

		return () => {
			cancelled = true;
			if (revokedUrl) URL.revokeObjectURL(revokedUrl);
		};
	});

	function submitComment(event: SubmitEvent) {
		event.preventDefault();
		const trimmed = commentDraft.trim();
		if (!trimmed) return;
		pacemateStore.addComment(session.id, trimmed);
		commentDraft = '';
	}
</script>

<article class="rounded-[20px] border border-border-subtle bg-surface p-4">
	<!-- Postcard Header -->
	<div class="flex items-start justify-between gap-3">
		<div class="flex min-w-0 items-center gap-2.5">
			<div
				class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white {avatarBg(member?.accentKey)}"
			>
				{member?.initials ?? 'PM'}
			</div>
			<div class="min-w-0">
				<div class="flex items-center gap-1.5">
					<span class="truncate text-[15px] font-semibold text-ink-primary">
						{member?.displayName ?? 'Friend'}
					</span>
					<span class="text-ink-muted">·</span>
					<span class="shrink-0 text-[13px] text-ink-secondary">
						{formatRelativeTime(session.occurredAt, pacemateStore.now)}
					</span>
				</div>
				<p class="truncate text-[13px] text-ink-secondary">
					{session.spotNameSnapshot ?? sportConfig.label}{#if session.citySnapshot}, {session.citySnapshot}{/if}
				</p>
			</div>
		</div>

		<!-- Weather pill -->
		{#if session.airTempC !== null}
			<div class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-subtle px-2.5 py-1 text-[12px] font-medium text-ink-secondary">
				<WeatherIcon code={session.weatherCode} size={14} />
				<span class="font-mono tabular-nums text-ink-primary">{session.airTempC}°C</span>
			</div>
		{/if}
	</div>

	{#if session.pendingSync}
		<div class="mt-3 inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-3 py-1 text-[12px] font-medium text-warning">
			<CloudOff size={13} strokeWidth={1.75} />
			<span>{sportConfig.offlineSavedBadge}</span>
		</div>
	{/if}

	<!-- Hero Metric Row -->
	<div class="mt-3.5 flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
		<span class="text-[28px] leading-[32px] font-bold tracking-tight tabular-nums text-ink-primary">
			{formatDistanceForSport(session.distanceMeters, session.sport)}
		</span>
		{#if session.sport === 'swimming' && session.lanesCount}
			<span class="font-mono text-[13px] tabular-nums text-ink-muted">
				({session.lanesCount} lanes)
			</span>
		{/if}
		{#if session.durationMinutes}
			<span class="text-ink-muted">·</span>
			<span class="font-mono text-[14px] font-medium tabular-nums text-ink-secondary">
				{session.durationMinutes} min
			</span>
		{/if}
		{#if perfLabel}
			<span class="text-ink-muted">·</span>
			<span class="font-mono text-[13px] tabular-nums text-ink-secondary">
				{perfLabel}
			</span>
		{/if}
	</div>

	<!-- Badges Row (Vibe + Water Temp or Elevation) -->
	{#if vibeLabel || session.waterTempC !== null || (session.elevationGainMeters !== null && session.elevationGainMeters > 0)}
		<div class="mt-2.5 flex flex-wrap items-center gap-2">
			{#if vibeLabel}
				<span class="inline-flex items-center rounded-full bg-brand-soft px-2.5 py-1 text-[12px] font-semibold text-brand">
					{vibeLabel}
				</span>
			{/if}
			{#if session.sport === 'swimming' && session.waterTempC !== null}
				<span class="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-1 text-[12px] font-medium text-ink-secondary">
					<Thermometer size={13} strokeWidth={1.75} class="text-brand" />
					<span class="font-mono tabular-nums">{session.waterTempC}°C water</span>
				</span>
			{/if}
			{#if session.sport !== 'swimming' && session.elevationGainMeters !== null && session.elevationGainMeters > 0}
				<span class="inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-1 text-[12px] font-medium text-ink-secondary">
					<Mountain size={13} strokeWidth={1.75} class="text-brand" />
					<span class="font-mono tabular-nums">+{session.elevationGainMeters} m elev</span>
				</span>
			{/if}
		</div>
	{/if}

	<!-- Postcard Photo -->
	{#if resolvedPhotoUrl}
		<div class="mt-3.5 overflow-hidden rounded-[14px] border border-border-subtle bg-subtle">
			<img
				src={resolvedPhotoUrl}
				alt="Postcard from {session.spotNameSnapshot ?? sportConfig.label}"
				class="aspect-[16/10] w-full object-cover"
				loading="lazy"
			/>
		</div>
	{/if}

	<!-- Postcard Note -->
	{#if session.note}
		<p class="mt-3 text-[15px] leading-[22px] text-ink-primary">
			{session.note}
		</p>
	{/if}

	<!-- Reactions & Comments Footer -->
	<div class="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
		<div class="flex flex-wrap items-center gap-1.5">
			{#each activeReactions as [emoji, users] (emoji)}
				{@const reactedByMe = users.includes(pacemateStore.activeMember.id)}
				<button
					type="button"
					onclick={() => pacemateStore.toggleReaction(session.id, emoji)}
					class="inline-flex min-h-[38px] items-center gap-1 rounded-full border px-2.5 text-[13px] font-medium transition-colors"
					class:border-brand={reactedByMe}
					class:bg-brand-soft={reactedByMe}
					class:text-brand={reactedByMe}
					class:border-border-subtle={!reactedByMe}
					class:bg-subtle={!reactedByMe}
					class:text-ink-primary={!reactedByMe}
				>
					<span>{emoji}</span>
					<span class="font-mono text-[12px] tabular-nums">{users.length}</span>
				</button>
			{/each}

			<button
				type="button"
				onclick={() => (showReactionPicker = !showReactionPicker)}
				class="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full border border-border-subtle bg-surface text-ink-secondary transition-colors hover:border-brand hover:text-brand"
				aria-label="Add reaction"
			>
				<Plus size={15} strokeWidth={1.75} />
			</button>
		</div>

		<div class="flex items-center gap-1">
			<button
				type="button"
				onclick={() => (showComments = !showComments)}
				class="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink-primary"
			>
				<MessageCircle size={15} strokeWidth={1.75} />
				<span>
					{session.comments.length === 0
						? 'Reply'
						: `${session.comments.length} ${session.comments.length === 1 ? 'reply' : 'replies'}`}
				</span>
			</button>

			{#if isOwnSession}
				<button
					type="button"
					onclick={() => pacemateStore.deleteSession(session.id)}
					class="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-danger-soft hover:text-danger"
					aria-label="Delete postcard"
				>
					<Trash2 size={15} strokeWidth={1.75} />
				</button>
			{/if}
		</div>
	</div>

	{#if showReactionPicker}
		<div class="mt-2.5 flex flex-wrap gap-1.5 rounded-[14px] bg-subtle p-2">
			{#each sportConfig.reactions as option (option.emoji)}
				<button
					type="button"
					title={option.label}
					onclick={() => {
						pacemateStore.toggleReaction(session.id, option.emoji);
						showReactionPicker = false;
					}}
					class="inline-flex min-h-[40px] items-center gap-1 rounded-full bg-surface px-2.5 text-[13px] text-ink-primary transition-transform hover:scale-105"
				>
					<span>{option.emoji}</span>
					<span class="text-[11px] text-ink-secondary">{option.label}</span>
				</button>
			{/each}
		</div>
	{/if}

	{#if showComments || session.comments.length > 0}
		<div class="mt-3 space-y-2 border-t border-border-subtle/70 pt-3">
			{#each session.comments as comment (comment.id)}
				{@const author = pacemateStore.activeCircle.members[comment.userId]}
				<div class="rounded-[12px] bg-subtle/70 px-3 py-2 text-[13px]">
					<div class="flex items-center justify-between gap-2">
						<span class="font-semibold text-ink-primary">
							{author?.displayName ?? 'Friend'}
						</span>
						<span class="text-[11px] text-ink-muted">
							{formatRelativeTime(comment.createdAt, pacemateStore.now)}
						</span>
					</div>
					<p class="mt-0.5 text-ink-primary">{comment.body}</p>
				</div>
			{/each}

			{#if showComments}
				<form onsubmit={submitComment} class="flex items-center gap-2 pt-1">
					<input
						type="text"
						bind:value={commentDraft}
						maxlength={500}
						placeholder="Write a note back…"
						class="min-h-[44px] flex-1 rounded-[12px] border border-border-subtle bg-canvas px-3 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-brand focus:outline-none"
					/>
					<button
						type="submit"
						disabled={!commentDraft.trim()}
						class="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] bg-brand text-white transition-opacity disabled:opacity-40"
						aria-label="Send reply"
					>
						<Send size={15} strokeWidth={1.75} />
					</button>
				</form>
			{/if}
		</div>
	{/if}
</article>
