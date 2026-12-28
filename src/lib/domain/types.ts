export type Sport = 'swimming' | 'running' | 'cycling';

export type MemberAccentKey = 'a' | 'b' | 'c' | 'd';

export type SwimSpotType = 'outdoor_pool' | 'indoor_pool' | 'open_water';
export type RunSpotType = 'road' | 'trail' | 'track' | 'park';
export type RideSpotType = 'road_ride' | 'gravel' | 'commute' | 'climb';
export type SpotType = SwimSpotType | RunSpotType | RideSpotType;

export type ChallengeMode = 'coop' | 'duel';
export type ChallengeMetric = 'distance_meters' | 'session_count';

export interface Member {
	id: string;
	displayName: string;
	initials: string;
	homeCity: string;
	countryCode: 'DE' | 'CY' | 'NL' | string;
	timezone: string;
	accentKey: MemberAccentKey;
	weeklyTargetSessions: number;
	quietHoursStart: number | null;
	quietHoursEnd: number | null;
	currentWeather: {
		airTempC: number;
		weatherCode: number;
	};
}

export interface Spot {
	id: string;
	circleId: string;
	sport: Sport;
	name: string;
	city: string;
	countryCode: string;
	spotType: SpotType;
	/** Pool length in meters (25 or 50) for swimming spots; null for open water / run / ride */
	lengthMeters: 25 | 50 | null;
	/** Typical route distance in meters for running & cycling routes */
	defaultDistanceMeters: number | null;
	/** Typical elevation gain in meters for running & cycling routes */
	elevationGainMeters: number | null;
	notes: string | null;
	createdBy: string;
	createdAt: string;
}

export interface SessionComment {
	id: string;
	userId: string;
	body: string;
	createdAt: string;
}

export interface Session {
	id: string;
	circleId: string;
	sport: Sport;
	userId: string;
	spotId: string | null;
	spotNameSnapshot: string | null;
	citySnapshot: string | null;
	occurredAt: string;
	distanceMeters: number;
	lanesCount: number | null;
	durationMinutes: number | null;
	waterTempC: number | null;
	elevationGainMeters: number | null;
	airTempC: number | null;
	weatherCode: number | null;
	vibe: string | null;
	note: string | null;
	/** Either a static demo path (/demo/...) or an IndexedDB key prefixed with "idb:" */
	photoRef: string | null;
	reactions: Record<string, string[]>;
	comments: SessionComment[];
	/** Local-only flag simulating Firestore hasPendingWrites while offline */
	pendingSync: boolean;
	createdAt: string;
}

export interface Ping {
	id: string;
	circleId: string;
	userId: string;
	presetKey: string;
	message: string;
	acknowledgedBy: string[];
	expiresAt: string;
	createdAt: string;
}

export interface Challenge {
	id: string;
	circleId: string;
	createdBy: string;
	title: string;
	mode: ChallengeMode;
	metric: ChallengeMetric;
	targetValue: number | null;
	startsAt: string;
	endsAt: string;
	createdAt: string;
}

export interface RhythmPause {
	id: string;
	circleId: string;
	userId: string;
	weekStart: string; // ISO Monday YYYY-MM-DD
	reason: string | null;
	createdAt: string;
}

export interface Circle {
	id: string;
	name: string;
	sport: Sport;
	memberIds: string[];
	members: Record<string, Member>;
	activeCrossingId: string;
}
