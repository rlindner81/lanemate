import { browser } from '$app/environment';
import { computeChallengeProgress } from '$lib/domain/challenges';
import { computeCrossingProgress, getCrossingMilestones } from '$lib/domain/crossing';
import {
	createChallengeSchema,
	createCommentSchema,
	createPingSchema,
	createSessionSchema,
	createSpotSchema,
	type CreateChallengeInput,
	type CreatePingInput,
	type CreateSessionInput,
	type CreateSpotInput
} from '$lib/domain/schemas';
import { getSportConfig } from '$lib/domain/sports';
import type {
	Challenge,
	Circle,
	Member,
	Ping,
	RhythmPause,
	Session,
	Spot
} from '$lib/domain/types';
import { computeWeeklyRhythm, getLocalIsoWeekStart } from '$lib/domain/wave';
import { deleteStoredPhoto } from '$lib/offline/photo-queue';
import { createDemoSeed, resolveDemoPhotoRef, type DemoSeedState } from './demo-seed';

const STORAGE_KEY = 'pacemate:offline-demo:v1';
const THEME_KEY = 'pacemate:theme';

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
		if (
			!Array.isArray(parsed.circles) ||
			parsed.circles.length === 0 ||
			!Array.isArray(parsed.sessions) ||
			!Array.isArray(parsed.spots)
		) {
			return fallback;
		}
		return {
			circles: parsed.circles,
			spots: parsed.spots,
			sessions: parsed.sessions.map((s) => ({
				...s,
				photoRef: resolveDemoPhotoRef(s.photoRef)
			})),
			pings: parsed.pings ?? [],
			challenges: parsed.challenges ?? [],
			rhythmPauses: parsed.rhythmPauses ?? [],
			activeCircleId: parsed.activeCircleId ?? parsed.circles[0].id,
			activeUserId: parsed.activeUserId ?? 'richard',
			simulatedOffline: Boolean(parsed.simulatedOffline)
		};
	} catch {
		return fallback;
	}
}

class PacemateStore {
	circles = $state<Circle[]>(createDemoSeed().circles);
	spots = $state<Spot[]>([]);
	sessions = $state<Session[]>([]);
	pings = $state<Ping[]>([]);
	challenges = $state<Challenge[]>([]);
	rhythmPauses = $state<RhythmPause[]>([]);
	activeCircleId = $state<string>('circle-swim-de-cy');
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

	activeCircle = $derived<Circle>(
		this.circles.find((c) => c.id === this.activeCircleId) ?? this.circles[0]
	);

	activeSport = $derived(this.activeCircle.sport);

	sportConfig = $derived(getSportConfig(this.activeSport));

	membersList = $derived<Member[]>(
		this.activeCircle.memberIds
			.map((id) => this.activeCircle.members[id])
			.filter((m): m is Member => Boolean(m))
	);

	activeMember = $derived<Member>(
		this.activeCircle.members[this.activeUserId] ?? this.membersList[0]
	);

	circleSpots = $derived<Spot[]>(
		this.spots.filter((s) => s.circleId === this.activeCircle.id)
	);

	circleSessions = $derived<Session[]>(
		this.sessions.filter((s) => s.circleId === this.activeCircle.id)
	);

	sortedSessions = $derived<Session[]>(
		[...this.circleSessions].sort(
			(a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
		)
	);

	pendingSyncCount = $derived<number>(
		this.sessions.filter((s) => s.pendingSync).length
	);

	crossing = $derived(
		computeCrossingProgress(
			this.circleSessions,
			this.membersList,
			getCrossingMilestones(this.activeSport)
		)
	);

	rhythm = $derived(
		computeWeeklyRhythm(
			this.circleSessions,
			this.rhythmPauses.filter((p) => p.circleId === this.activeCircle.id),
			this.membersList,
			this.now
		)
	);

	activePing = $derived<Ping | null>(
		[...this.pings]
			.filter(
				(p) =>
					p.circleId === this.activeCircle.id &&
					new Date(p.expiresAt).getTime() > this.now.getTime()
			)
			.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0] ??
			null
	);

	challengeProgressList = $derived(
		this.challenges
			.filter((c) => c.circleId === this.activeCircle.id)
			.map((c) => computeChallengeProgress(c, this.circleSessions, this.membersList, this.now))
	);

	init() {
		if (this.initialized) return;
		this.initialized = true;

		const data = loadInitialState();
		this.circles = data.circles;
		this.spots = data.spots;
		this.sessions = data.sessions;
		this.pings = data.pings;
		this.challenges = data.challenges;
		this.rhythmPauses = data.rhythmPauses;
		this.activeCircleId = data.activeCircleId;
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

			window.setInterval(() => {
				this.now = new Date();
			}, 30_000);
		}
	}

	private persist() {
		if (!browser) return;
		const payload: PersistedData = {
			circles: this.circles,
			spots: this.spots,
			sessions: this.sessions,
			pings: this.pings,
			challenges: this.challenges,
			rhythmPauses: this.rhythmPauses,
			activeCircleId: this.activeCircleId,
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

	switchCircle(circleId: string) {
		const target = this.circles.find((c) => c.id === circleId);
		if (!target) return;
		this.activeCircleId = target.id;
		// Keep active user if they belong to the target circle; otherwise default to first member (Richard)
		if (!target.members[this.activeUserId]) {
			this.activeUserId = target.memberIds[0];
		}
		this.persist();
	}

	switchActiveMember(userId: string) {
		if (!this.activeCircle.members[userId]) return;
		this.activeUserId = userId;
		this.persist();
		this.pushToast(`Viewing circle as ${this.activeCircle.members[userId].displayName}`);
	}

	setSimulatedOffline(offline: boolean) {
		this.simulatedOffline = offline;
		this.persist();
		if (offline) {
			this.pushToast(
				`Offline mode on — new ${this.sportConfig.nounPlural} will queue locally`,
				'warning'
			);
		} else if (this.browserOnline) {
			this.flushPendingSync();
		}
	}

	flushPendingSync() {
		const pending = this.sessions.filter((s) => s.pendingSync).length;
		if (pending === 0) return;
		this.sessions = this.sessions.map((s) =>
			s.pendingSync ? { ...s, pendingSync: false } : s
		);
		this.persist();
		this.pushToast(
			pending === 1
				? '1 offline postcard synced to Pacemate'
				: `${pending} offline postcards synced to Pacemate`,
			'success'
		);
	}

	lastSessionFor(userId: string): Session | null {
		return this.sortedSessions.find((s) => s.userId === userId) ?? null;
	}

	logSession(input: CreateSessionInput, customSessionId?: string): Session {
		const parsed = createSessionSchema.parse(input);
		const member = this.activeMember;
		const circle = this.activeCircle;
		const spot = parsed.spotId
			? (this.circleSpots.find((s) => s.id === parsed.spotId) ?? null)
			: null;

		const nowIso = new Date().toISOString();
		const session: Session = {
			id: customSessionId ?? crypto.randomUUID(),
			circleId: circle.id,
			sport: parsed.sport,
			userId: member.id,
			spotId: spot?.id ?? null,
			spotNameSnapshot: spot?.name ?? `${member.homeCity} ${this.sportConfig.shortLabel}`,
			citySnapshot: spot?.city ?? member.homeCity,
			occurredAt: nowIso,
			distanceMeters: parsed.distanceMeters,
			lanesCount: parsed.lanesCount,
			durationMinutes: parsed.durationMinutes,
			waterTempC: parsed.waterTempC,
			elevationGainMeters: parsed.elevationGainMeters,
			airTempC: member.currentWeather.airTempC,
			weatherCode: member.currentWeather.weatherCode,
			vibe: parsed.vibe,
			note: parsed.note && parsed.note.length > 0 ? parsed.note : null,
			photoRef: parsed.photoRef,
			reactions: {},
			comments: [],
			pendingSync: this.isOffline,
			createdAt: nowIso
		};

		this.sessions = [session, ...this.sessions];
		this.now = new Date();
		this.quickLogOpen = false;
		this.persist();

		this.justLoggedPulse = true;
		if (browser) {
			window.setTimeout(() => {
				this.justLoggedPulse = false;
			}, 1400);
		}

		if (this.isOffline) {
			this.pushToast(this.sportConfig.offlineToast, 'warning');
		} else {
			this.pushToast('Postcard added to the circle.', 'success');
		}

		return session;
	}

	async deleteSession(sessionId: string) {
		const target = this.sessions.find((s) => s.id === sessionId);
		if (!target) return;
		this.sessions = this.sessions.filter((s) => s.id !== sessionId);
		this.persist();
		await deleteStoredPhoto(target.photoRef);
		this.pushToast('Postcard removed.');
	}

	toggleReaction(sessionId: string, emoji: string) {
		const uid = this.activeMember.id;
		this.sessions = this.sessions.map((session) => {
			if (session.id !== sessionId) return session;
			const current = session.reactions[emoji] ?? [];
			const nextUsers = current.includes(uid)
				? current.filter((id) => id !== uid)
				: [...current, uid];
			const nextReactions = { ...session.reactions };
			if (nextUsers.length === 0) {
				delete nextReactions[emoji];
			} else {
				nextReactions[emoji] = nextUsers;
			}
			return { ...session, reactions: nextReactions };
		});
		this.persist();
	}

	addComment(sessionId: string, body: string) {
		const parsed = createCommentSchema.parse({ body });
		const comment = {
			id: crypto.randomUUID(),
			userId: this.activeMember.id,
			body: parsed.body,
			createdAt: new Date().toISOString()
		};
		this.sessions = this.sessions.map((session) =>
			session.id === sessionId
				? { ...session, comments: [...session.comments, comment] }
				: session
		);
		this.persist();
	}

	sendPing(input: CreatePingInput) {
		const parsed = createPingSchema.parse(input);
		const nowDate = new Date();
		const ping: Ping = {
			id: crypto.randomUUID(),
			circleId: this.activeCircle.id,
			userId: this.activeMember.id,
			presetKey: parsed.presetKey,
			message: parsed.message,
			acknowledgedBy: [],
			expiresAt: new Date(nowDate.getTime() + 12 * 3600_000).toISOString(),
			createdAt: nowDate.toISOString()
		};
		this.pings = [ping, ...this.pings];
		this.now = nowDate;
		this.persist();
		this.pushToast(`${this.sportConfig.pingName} sent to the circle.`, 'success');
	}

	acknowledgePing(pingId: string) {
		const uid = this.activeMember.id;
		this.pings = this.pings.map((p) => {
			if (p.id !== pingId || p.acknowledgedBy.includes(uid)) return p;
			return { ...p, acknowledgedBy: [...p.acknowledgedBy, uid] };
		});
		this.persist();
		this.pushToast(`${this.sportConfig.pingBackLabel}!`);
	}

	addSpot(input: CreateSpotInput) {
		const parsed = createSpotSchema.parse(input);
		const spot: Spot = {
			id: crypto.randomUUID(),
			circleId: this.activeCircle.id,
			sport: parsed.sport,
			name: parsed.name,
			city: parsed.city,
			countryCode: parsed.countryCode.toUpperCase(),
			spotType: parsed.spotType,
			lengthMeters:
				parsed.sport === 'swimming' && parsed.spotType !== 'open_water'
					? parsed.lengthMeters
					: null,
			defaultDistanceMeters:
				parsed.sport !== 'swimming' ? parsed.defaultDistanceMeters : null,
			elevationGainMeters:
				parsed.sport !== 'swimming' ? parsed.elevationGainMeters : null,
			notes: parsed.notes && parsed.notes.length > 0 ? parsed.notes : null,
			createdBy: this.activeMember.id,
			createdAt: new Date().toISOString()
		};
		this.spots = [spot, ...this.spots];
		this.persist();
		this.pushToast(`${spot.name} added to ${this.sportConfig.spotbookTitle}.`, 'success');
		return spot;
	}

	createChallenge(input: CreateChallengeInput) {
		const parsed = createChallengeSchema.parse(input);
		const start = new Date();
		const end = new Date(start.getTime() + parsed.durationDays * 24 * 3600_000);
		const challenge: Challenge = {
			id: crypto.randomUUID(),
			circleId: this.activeCircle.id,
			createdBy: this.activeMember.id,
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
		const member = this.activeMember;
		const circleId = this.activeCircle.id;
		const weekStart = getLocalIsoWeekStart(this.now, member.timezone);
		const existing = this.rhythmPauses.find(
			(p) => p.circleId === circleId && p.userId === member.id && p.weekStart === weekStart
		);
		if (existing) {
			this.rhythmPauses = this.rhythmPauses.filter((p) => p.id !== existing.id);
			this.pushToast('Travel pause lifted — jump back in!');
		} else {
			this.rhythmPauses = [
				...this.rhythmPauses,
				{
					id: crypto.randomUUID(),
					circleId,
					userId: member.id,
					weekStart,
					reason: reason.trim() || 'Travel / rest week',
					createdAt: new Date().toISOString()
				}
			];
			this.pushToast('Rhythm paused for travel. Jump back in whenever you’re ready.');
		}
		this.persist();
	}

	updateMemberPreferences(
		userId: string,
		patch: Partial<Pick<Member, 'weeklyTargetSessions' | 'quietHoursStart' | 'quietHoursEnd'>>
	) {
		const circleId = this.activeCircle.id;
		this.circles = this.circles.map((circle) => {
			if (circle.id !== circleId || !circle.members[userId]) return circle;
			return {
				...circle,
				members: {
					...circle.members,
					[userId]: { ...circle.members[userId], ...patch }
				}
			};
		});
		this.persist();
		this.pushToast('Preferences saved.');
	}

	resetDemoData() {
		const fresh = createDemoSeed();
		this.circles = fresh.circles;
		this.spots = fresh.spots;
		this.sessions = fresh.sessions;
		this.pings = fresh.pings;
		this.challenges = fresh.challenges;
		this.rhythmPauses = fresh.rhythmPauses;
		this.activeCircleId = fresh.activeCircleId;
		this.activeUserId = fresh.activeUserId;
		this.simulatedOffline = false;
		this.now = new Date();
		this.persist();
		this.pushToast('Demo data reset across all three sports.', 'success');
	}
}

export const pacemateStore = new PacemateStore();
