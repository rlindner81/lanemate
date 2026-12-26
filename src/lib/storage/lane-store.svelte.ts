import { browser } from '$app/environment';
import { computeChallengeProgress } from '$lib/domain/challenges';
import { computeCrossingProgress } from '$lib/domain/crossing';
import {
	createChallengeSchema,
	createCommentSchema,
	createPoolSchema,
	createSplashSchema,
	createSwimSchema,
	type CreateChallengeInput,
	type CreatePoolInput,
	type CreateSplashInput,
	type CreateSwimInput
} from '$lib/domain/schemas';
import type {
	Challenge,
	Lane,
	Pool,
	ReactionEmoji,
	Splash,
	Swim,
	Swimmer,
	WavePause
} from '$lib/domain/types';
import { computeWeeklyWave, getLocalIsoWeekStart } from '$lib/domain/wave';
import { deleteStoredPhoto } from '$lib/offline/photo-queue';
import { createDemoSeed, type DemoSeedState } from './demo-seed';

const STORAGE_KEY = 'lanemate:offline-demo:v3';
const THEME_KEY = 'lanemate:theme';

interface PersistedData extends DemoSeedState {
	simulatedOffline: boolean;
}

export interface ToastMessage {
	id: string;
	text: string;
	tone: 'default' | 'success' | 'warning';
}

function loadInitialState(): PersistedData {
	const fallback: PersistedData = {
		...createDemoSeed(),
		simulatedOffline: false
	};

	if (!browser) return fallback;

	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return fallback;
		const parsed = JSON.parse(raw) as Partial<PersistedData>;
		if (!parsed.lane || !Array.isArray(parsed.swims) || !Array.isArray(parsed.pools)) {
			return fallback;
		}
		return {
			lane: parsed.lane,
			pools: parsed.pools,
			swims: parsed.swims,
			splashes: parsed.splashes ?? [],
			challenges: parsed.challenges ?? [],
			wavePauses: parsed.wavePauses ?? [],
			activeUserId: parsed.activeUserId ?? 'richard',
			simulatedOffline: Boolean(parsed.simulatedOffline)
		};
	} catch {
		return fallback;
	}
}

class LaneStore {
	lane = $state<Lane>(createDemoSeed().lane);
	pools = $state<Pool[]>([]);
	swims = $state<Swim[]>([]);
	splashes = $state<Splash[]>([]);
	challenges = $state<Challenge[]>([]);
	wavePauses = $state<WavePause[]>([]);
	activeUserId = $state<string>('richard');
	simulatedOffline = $state<boolean>(false);
	browserOnline = $state<boolean>(true);
	theme = $state<'light' | 'dark'>('light');

	quickLogOpen = $state<boolean>(false);
	justLoggedPulse = $state<boolean>(false);
	toasts = $state<ToastMessage[]>([]);
	now = $state<Date>(new Date());

	private initialized = false;

	isOffline = $derived(this.simulatedOffline || !this.browserOnline);

	membersList = $derived<Swimmer[]>(
		this.lane.memberIds
			.map((id) => this.lane.members[id])
			.filter((m): m is Swimmer => Boolean(m))
	);

	activeSwimmer = $derived<Swimmer>(
		this.lane.members[this.activeUserId] ?? this.membersList[0]
	);

	otherSwimmer = $derived<Swimmer | null>(
		this.membersList.find((m) => m.id !== this.activeSwimmer?.id) ?? null
	);

	sortedSwims = $derived<Swim[]>(
		[...this.swims].sort(
			(a, b) => new Date(b.swamAt).getTime() - new Date(a.swamAt).getTime()
		)
	);

	pendingSyncCount = $derived<number>(
		this.swims.filter((s) => s.pendingSync).length
	);

	crossing = $derived(
		computeCrossingProgress(this.swims, this.membersList)
	);

	wave = $derived(
		computeWeeklyWave(this.swims, this.wavePauses, this.membersList, this.now)
	);

	activeSplash = $derived<Splash | null>(
		[...this.splashes]
			.filter((s) => new Date(s.expiresAt).getTime() > this.now.getTime())
			.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0] ??
			null
	);

	challengeProgressList = $derived(
		this.challenges.map((c) =>
			computeChallengeProgress(c, this.swims, this.membersList, this.now)
		)
	);

	init() {
		if (this.initialized) return;
		this.initialized = true;

		const data = loadInitialState();
		this.lane = data.lane;
		this.pools = data.pools;
		this.swims = data.swims;
		this.splashes = data.splashes;
		this.challenges = data.challenges;
		this.wavePauses = data.wavePauses;
		this.activeUserId = data.activeUserId;
		this.simulatedOffline = data.simulatedOffline;

		if (browser) {
			this.browserOnline = navigator.onLine;
			const savedTheme = localStorage.getItem(THEME_KEY);
			if (savedTheme === 'dark' || savedTheme === 'light') {
				this.theme = savedTheme;
			}
			this.applyThemeClass();

			window.addEventListener('online', () => {
				this.browserOnline = true;
				if (!this.simulatedOffline) {
					this.flushPendingSync();
				}
			});
			window.addEventListener('offline', () => {
				this.browserOnline = false;
			});

			// Keep local clocks & relative timestamps fresh
			window.setInterval(() => {
				this.now = new Date();
			}, 30_000);
		}
	}

	private persist() {
		if (!browser) return;
		const payload: PersistedData = {
			lane: this.lane,
			pools: this.pools,
			swims: this.swims,
			splashes: this.splashes,
			challenges: this.challenges,
			wavePauses: this.wavePauses,
			activeUserId: this.activeUserId,
			simulatedOffline: this.simulatedOffline
		};
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
		} catch {
			// Ignore storage quota errors in demo mode
		}
	}

	private applyThemeClass() {
		if (!browser) return;
		document.documentElement.classList.toggle('dark', this.theme === 'dark');
		const meta = document.querySelector('meta[name="theme-color"]');
		if (meta) {
			meta.setAttribute('content', this.theme === 'dark' ? '#0D171C' : '#F7F6F2');
		}
	}

	pushToast(text: string, tone: ToastMessage['tone'] = 'default') {
		const id = crypto.randomUUID();
		this.toasts = [...this.toasts, { id, text, tone }];
		if (browser) {
			window.setTimeout(() => {
				this.toasts = this.toasts.filter((t) => t.id !== id);
			}, 3200);
		}
	}

	setTheme(next: 'light' | 'dark') {
		this.theme = next;
		if (browser) {
			localStorage.setItem(THEME_KEY, next);
		}
		this.applyThemeClass();
	}

	switchActiveSwimmer(userId: string) {
		if (!this.lane.members[userId]) return;
		this.activeUserId = userId;
		this.persist();
		this.pushToast(`Viewing lane as ${this.lane.members[userId].displayName}`);
	}

	setSimulatedOffline(offline: boolean) {
		this.simulatedOffline = offline;
		this.persist();
		if (offline) {
			this.pushToast('Offline poolside mode on — swims will queue locally', 'warning');
		} else if (this.browserOnline) {
			this.flushPendingSync();
		}
	}

	flushPendingSync() {
		const pending = this.swims.filter((s) => s.pendingSync).length;
		if (pending === 0) return;
		this.swims = this.swims.map((s) => (s.pendingSync ? { ...s, pendingSync: false } : s));
		this.persist();
		this.pushToast(
			pending === 1
				? '1 poolside swim synced to the Lane'
				: `${pending} poolside swims synced to the Lane`,
			'success'
		);
	}

	lastSwimFor(userId: string): Swim | null {
		return this.sortedSwims.find((s) => s.userId === userId) ?? null;
	}

	logSwim(input: CreateSwimInput, customSwimId?: string): Swim {
		const parsed = createSwimSchema.parse(input);
		const swimmer = this.activeSwimmer;
		const pool = parsed.poolId
			? (this.pools.find((p) => p.id === parsed.poolId) ?? null)
			: null;

		const nowIso = new Date().toISOString();
		const swim: Swim = {
			id: customSwimId ?? crypto.randomUUID(),
			userId: swimmer.id,
			poolId: pool?.id ?? null,
			poolNameSnapshot: pool?.name ?? `${swimmer.homeCity} Swim`,
			citySnapshot: pool?.city ?? swimmer.homeCity,
			swamAt: nowIso,
			distanceMeters: parsed.distanceMeters,
			lanesCount: parsed.lanesCount,
			durationMinutes: parsed.durationMinutes,
			waterTempC: parsed.waterTempC,
			airTempC: swimmer.currentWeather.airTempC,
			weatherCode: swimmer.currentWeather.weatherCode,
			vibe: parsed.vibe,
			note: parsed.note && parsed.note.length > 0 ? parsed.note : null,
			photoRef: parsed.photoRef,
			reactions: {},
			comments: [],
			pendingSync: this.isOffline,
			createdAt: nowIso
		};

		this.swims = [swim, ...this.swims];
		this.now = new Date();
		this.quickLogOpen = false;
		this.persist();

		// Trigger subtle crossing bar ripple
		this.justLoggedPulse = true;
		if (browser) {
			window.setTimeout(() => {
				this.justLoggedPulse = false;
			}, 1400);
		}

		if (this.isOffline) {
			this.pushToast('Saved poolside — will sync when you’re back online.', 'warning');
		} else {
			this.pushToast('Postcard added to the Lane.', 'success');
		}

		return swim;
	}

	async deleteSwim(swimId: string) {
		const target = this.swims.find((s) => s.id === swimId);
		if (!target) return;
		this.swims = this.swims.filter((s) => s.id !== swimId);
		this.persist();
		await deleteStoredPhoto(target.photoRef);
		this.pushToast('Swim removed from Lane.');
	}

	toggleReaction(swimId: string, emoji: ReactionEmoji) {
		const uid = this.activeUserId;
		this.swims = this.swims.map((swim) => {
			if (swim.id !== swimId) return swim;
			const current = swim.reactions[emoji] ?? [];
			const nextUsers = current.includes(uid)
				? current.filter((id) => id !== uid)
				: [...current, uid];
			const nextReactions = { ...swim.reactions };
			if (nextUsers.length === 0) {
				delete nextReactions[emoji];
			} else {
				nextReactions[emoji] = nextUsers;
			}
			return { ...swim, reactions: nextReactions };
		});
		this.persist();
	}

	addComment(swimId: string, body: string) {
		const parsed = createCommentSchema.parse({ body });
		const comment = {
			id: crypto.randomUUID(),
			userId: this.activeUserId,
			body: parsed.body,
			createdAt: new Date().toISOString()
		};
		this.swims = this.swims.map((swim) =>
			swim.id === swimId ? { ...swim, comments: [...swim.comments, comment] } : swim
		);
		this.persist();
	}

	sendSplash(input: CreateSplashInput) {
		const parsed = createSplashSchema.parse(input);
		const nowDate = new Date();
		const splash: Splash = {
			id: crypto.randomUUID(),
			userId: this.activeUserId,
			presetKey: parsed.presetKey,
			message: parsed.message,
			acknowledgedBy: [],
			expiresAt: new Date(nowDate.getTime() + 12 * 3600_000).toISOString(),
			createdAt: nowDate.toISOString()
		};
		this.splashes = [splash, ...this.splashes];
		this.now = nowDate;
		this.persist();
		this.pushToast('Splash sent across the lane.', 'success');
	}

	acknowledgeSplash(splashId: string) {
		const uid = this.activeUserId;
		this.splashes = this.splashes.map((s) => {
			if (s.id !== splashId || s.acknowledgedBy.includes(uid)) return s;
			return { ...s, acknowledgedBy: [...s.acknowledgedBy, uid] };
		});
		this.persist();
		this.pushToast('Splashed back!');
	}

	addPool(input: CreatePoolInput) {
		const parsed = createPoolSchema.parse(input);
		const pool: Pool = {
			id: crypto.randomUUID(),
			name: parsed.name,
			city: parsed.city,
			countryCode: parsed.countryCode.toUpperCase(),
			poolType: parsed.poolType,
			lengthMeters: parsed.poolType === 'open_water' ? null : parsed.lengthMeters,
			notes: parsed.notes && parsed.notes.length > 0 ? parsed.notes : null,
			createdBy: this.activeUserId,
			createdAt: new Date().toISOString()
		};
		this.pools = [pool, ...this.pools];
		this.persist();
		this.pushToast(`${pool.name} added to your Poolbook.`, 'success');
		return pool;
	}

	createChallenge(input: CreateChallengeInput) {
		const parsed = createChallengeSchema.parse(input);
		const start = new Date();
		const end = new Date(start.getTime() + parsed.durationDays * 24 * 3600_000);
		const challenge: Challenge = {
			id: crypto.randomUUID(),
			createdBy: this.activeUserId,
			title: parsed.title,
			mode: parsed.mode,
			metric: parsed.metric,
			targetValue: parsed.mode === 'coop' ? parsed.targetValue : null,
			startsAt: start.toISOString(),
			endsAt: end.toISOString(),
			createdAt: start.toISOString()
		};
		this.challenges = [challenge, ...this.challenges];
		this.persist();
		this.pushToast('New challenge started.', 'success');
	}

	toggleCurrentWeekPause(reason = 'Travel / rest week') {
		const swimmer = this.activeSwimmer;
		const weekStart = getLocalIsoWeekStart(this.now, swimmer.timezone);
		const existing = this.wavePauses.find(
			(p) => p.userId === swimmer.id && p.weekStart === weekStart
		);
		if (existing) {
			this.wavePauses = this.wavePauses.filter((p) => p.id !== existing.id);
			this.pushToast('Travel pause lifted — jump back in!');
		} else {
			this.wavePauses = [
				...this.wavePauses,
				{
					id: crypto.randomUUID(),
					userId: swimmer.id,
					weekStart,
					reason: reason.trim() || 'Travel / rest week',
					createdAt: new Date().toISOString()
				}
			];
			this.pushToast('Wave paused for travel. Jump back in whenever you’re ready.');
		}
		this.persist();
	}

	updateSwimmerPreferences(
		userId: string,
		patch: Partial<Pick<Swimmer, 'weeklyTargetSwims' | 'quietHoursStart' | 'quietHoursEnd'>>
	) {
		const existing = this.lane.members[userId];
		if (!existing) return;
		this.lane = {
			...this.lane,
			members: {
				...this.lane.members,
				[userId]: { ...existing, ...patch }
			}
		};
		this.persist();
		this.pushToast('Preferences saved.');
	}

	resetDemoData() {
		const fresh = createDemoSeed();
		this.lane = fresh.lane;
		this.pools = fresh.pools;
		this.swims = fresh.swims;
		this.splashes = fresh.splashes;
		this.challenges = fresh.challenges;
		this.wavePauses = fresh.wavePauses;
		this.activeUserId = fresh.activeUserId;
		this.simulatedOffline = false;
		this.now = new Date();
		this.persist();
		this.pushToast('Demo data reset to fresh state.', 'success');
	}
}

export const laneStore = new LaneStore();
