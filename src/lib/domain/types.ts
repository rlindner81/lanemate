export type AccentKey = 'pool' | 'sun';

export type PoolType = 'outdoor_pool' | 'indoor_pool' | 'open_water';

export type VibeKey =
	| 'smooth'
	| 'tough'
	| 'freezing'
	| 'sun_drenched'
	| 'fast'
	| 'meditative';

export type SplashPresetKey = 'heading_out' | 'your_turn' | 'pool_check' | 'custom';

export type ChallengeMode = 'coop' | 'duel';
export type ChallengeMetric = 'distance_meters' | 'swim_count';

export type ReactionEmoji = '🏊' | '🥶' | '☀️' | '🍟' | '🌊' | '🔥';

export const VIBE_OPTIONS: ReadonlyArray<{ key: VibeKey; label: string }> = [
	{ key: 'smooth', label: 'Smooth' },
	{ key: 'sun_drenched', label: 'Sun-drenched' },
	{ key: 'tough', label: 'Tough' },
	{ key: 'freezing', label: 'Freezing' },
	{ key: 'fast', label: 'Fast' },
	{ key: 'meditative', label: 'Meditative' }
];

export const REACTION_OPTIONS: ReadonlyArray<{ emoji: ReactionEmoji; label: string }> = [
	{ emoji: '🏊', label: 'Nice set' },
	{ emoji: '🥶', label: 'Respect for cold water' },
	{ emoji: '☀️', label: 'Jealous of that sun' },
	{ emoji: '🍟', label: 'Earned the Freibad fries' },
	{ emoji: '🌊', label: 'Great vibe' },
	{ emoji: '🔥', label: 'Strong swim' }
];

export const SPLASH_PRESETS: ReadonlyArray<{
	key: Exclude<SplashPresetKey, 'custom'>;
	shortLabel: string;
	message: string;
}> = [
	{ key: 'heading_out', shortLabel: '🥽 Going in', message: 'Packing my goggles 🥽' },
	{ key: 'your_turn', shortLabel: '🌊 Your turn', message: 'Just finished — your turn! 🌊' },
	{
		key: 'pool_check',
		shortLabel: '👀 Pool check?',
		message: 'Pool check — you swimming this week? 👀'
	}
];

export interface Swimmer {
	id: string;
	displayName: string;
	initials: string;
	homeCity: string;
	countryCode: 'DE' | 'CY' | string;
	timezone: string;
	accentKey: AccentKey;
	weeklyTargetSwims: number;
	quietHoursStart: number | null;
	quietHoursEnd: number | null;
	currentWeather: {
		airTempC: number;
		weatherCode: number;
	};
}

export interface Pool {
	id: string;
	name: string;
	city: string;
	countryCode: 'DE' | 'CY' | string;
	poolType: PoolType;
	lengthMeters: 25 | 50 | null;
	notes: string | null;
	createdBy: string;
	createdAt: string;
}

export interface SwimComment {
	id: string;
	userId: string;
	body: string;
	createdAt: string;
}

export interface Swim {
	id: string;
	userId: string;
	poolId: string | null;
	poolNameSnapshot: string | null;
	citySnapshot: string | null;
	swamAt: string;
	distanceMeters: number;
	lanesCount: number | null;
	durationMinutes: number | null;
	waterTempC: number | null;
	airTempC: number | null;
	weatherCode: number | null;
	vibe: VibeKey | null;
	note: string | null;
	/** Either a static demo path (/demo/...) or an IndexedDB key prefixed with "idb:" */
	photoRef: string | null;
	reactions: Record<string, string[]>;
	comments: SwimComment[];
	/** Local-only flag simulating Firestore hasPendingWrites while offline */
	pendingSync: boolean;
	createdAt: string;
}

export interface Splash {
	id: string;
	userId: string;
	presetKey: SplashPresetKey;
	message: string;
	acknowledgedBy: string[];
	expiresAt: string;
	createdAt: string;
}

export interface Challenge {
	id: string;
	createdBy: string;
	title: string;
	mode: ChallengeMode;
	metric: ChallengeMetric;
	targetValue: number | null;
	startsAt: string;
	endsAt: string;
	createdAt: string;
}

export interface WavePause {
	id: string;
	userId: string;
	weekStart: string; // ISO Monday YYYY-MM-DD
	reason: string | null;
	createdAt: string;
}

export interface Lane {
	id: string;
	name: string;
	memberIds: string[];
	members: Record<string, Swimmer>;
	activeCrossingId: string;
}
