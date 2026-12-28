import cyprusSeaImg from '$lib/assets/demo/cyprus-sea.svg';
import frankfurtRunImg from '$lib/assets/demo/frankfurt-run.svg';
import freibadMorningImg from '$lib/assets/demo/freibad-morning.svg';
import karlsruheRideImg from '$lib/assets/demo/karlsruhe-ride.svg';
import { getLocalIsoWeekStart, shiftIsoWeekStart } from '$lib/domain/wave';
import type {
	Challenge,
	Circle,
	Ping,
	RhythmPause,
	Session,
	Spot
} from '$lib/domain/types';

const DEMO_PHOTOS: Record<string, string> = {
	'cyprus-sea': cyprusSeaImg,
	'freibad-morning': freibadMorningImg,
	'frankfurt-run': frankfurtRunImg,
	'karlsruhe-ride': karlsruheRideImg
};

/**
 * Normalizes legacy `/demo/<name>.svg` or stale hashed `/_app/immutable/assets/<name>.<hash>.svg`
 * references stored in localStorage to the current content-hashed Vite asset URL.
 */
export function resolveDemoPhotoRef(photoRef: string | null): string | null {
	if (!photoRef || photoRef.startsWith('idb:')) return photoRef;
	for (const [key, url] of Object.entries(DEMO_PHOTOS)) {
		if (photoRef.includes(key) && photoRef.endsWith('.svg')) {
			return url;
		}
	}
	return photoRef;
}

export interface DemoSeedState {
	circles: Circle[];
	spots: Spot[];
	sessions: Session[];
	pings: Ping[];
	challenges: Challenge[];
	rhythmPauses: RhythmPause[];
	activeCircleId: string;
	activeUserId: string;
}

function hoursAgo(now: Date, hours: number): string {
	return new Date(now.getTime() - hours * 3600_000).toISOString();
}

function daysAgo(now: Date, days: number, hourUtc = 8): string {
	const d = new Date(now.getTime() - days * 24 * 3600_000);
	d.setUTCHours(hourUtc, 15, 0, 0);
	return d.toISOString();
}

function isoWeekDay(weekStart: string, dayOffset: number, hourUtc = 8): string {
	const [y, m, d] = weekStart.split('-').map(Number);
	return new Date(Date.UTC(y, m - 1, d + dayOffset, hourUtc, 15, 0)).toISOString();
}

export function createDemoSeed(now: Date = new Date()): DemoSeedState {
	const currentWeekStart = getLocalIsoWeekStart(now, 'Europe/Berlin');
	const lastWeekStart = shiftIsoWeekStart(currentWeekStart, -1);
	const twoWeeksAgoStart = shiftIsoWeekStart(currentWeekStart, -2);
	const threeWeeksAgoStart = shiftIsoWeekStart(currentWeekStart, -3);

	const richardBase = {
		id: 'richard',
		displayName: 'Richard',
		initials: 'RL',
		homeCity: 'Heidelberg',
		countryCode: 'DE',
		timezone: 'Europe/Berlin',
		accentKey: 'a' as const,
		quietHoursStart: 22,
		quietHoursEnd: 7,
		currentWeather: {
			airTempC: 18,
			weatherCode: 2
		}
	};

	const circles: Circle[] = [
		{
			id: 'circle-swim-de-cy',
			name: 'Heidelberg ↔ Paphos',
			sport: 'swimming',
			memberIds: ['richard', 'paolo'],
			members: {
				richard: { ...richardBase, weeklyTargetSessions: 1 },
				paolo: {
					id: 'paolo',
					displayName: 'Paolo',
					initials: 'PA',
					homeCity: 'Paphos',
					countryCode: 'CY',
					timezone: 'Asia/Nicosia',
					accentKey: 'b',
					weeklyTargetSessions: 1,
					quietHoursStart: 23,
					quietHoursEnd: 7,
					currentWeather: {
						airTempC: 27,
						weatherCode: 0
					}
				}
			},
			activeCrossingId: 'germany_to_cyprus'
		},
		{
			id: 'circle-run-hd-ffm-ein',
			name: 'Heidelberg · Frankfurt · Eindhoven',
			sport: 'running',
			memberIds: ['richard', 'ben', 'hendrik'],
			members: {
				richard: { ...richardBase, weeklyTargetSessions: 2 },
				ben: {
					id: 'ben',
					displayName: 'Ben',
					initials: 'BE',
					homeCity: 'Frankfurt',
					countryCode: 'DE',
					timezone: 'Europe/Berlin',
					accentKey: 'b',
					weeklyTargetSessions: 2,
					quietHoursStart: 22,
					quietHoursEnd: 6,
					currentWeather: {
						airTempC: 16,
						weatherCode: 1
					}
				},
				hendrik: {
					id: 'hendrik',
					displayName: 'Hendrik',
					initials: 'HE',
					homeCity: 'Eindhoven',
					countryCode: 'NL',
					timezone: 'Europe/Amsterdam',
					accentKey: 'c',
					weeklyTargetSessions: 2,
					quietHoursStart: 23,
					quietHoursEnd: 7,
					currentWeather: {
						airTempC: 14,
						weatherCode: 61
					}
				}
			},
			activeCrossingId: 'three_city_triangle'
		},
		{
			id: 'circle-ride-hd-ka',
			name: 'Heidelberg ↔ Karlsruhe',
			sport: 'cycling',
			memberIds: ['richard', 'ines'],
			members: {
				richard: { ...richardBase, weeklyTargetSessions: 1 },
				ines: {
					id: 'ines',
					displayName: 'Ines',
					initials: 'IN',
					homeCity: 'Karlsruhe',
					countryCode: 'DE',
					timezone: 'Europe/Berlin',
					accentKey: 'b',
					weeklyTargetSessions: 1,
					quietHoursStart: 22,
					quietHoursEnd: 7,
					currentWeather: {
						airTempC: 19,
						weatherCode: 0
					}
				}
			},
			activeCrossingId: 'hd_ka_five'
		}
	];

	const spots: Spot[] = [
		// Swimming Spots
		{
			id: 'spot-aqwa-freibad',
			circleId: 'circle-swim-de-cy',
			sport: 'swimming',
			name: 'AQWA Freibad',
			city: 'Walldorf',
			countryCode: 'DE',
			spotType: 'outdoor_pool',
			lengthMeters: 50,
			defaultDistanceMeters: null,
			elevationGainMeters: null,
			notes:
				'50m Olympic outdoor pool (May–Sept, early swim from 07:00) right next to the natural Badesee.',
			createdBy: 'richard',
			createdAt: daysAgo(now, 45)
		},
		{
			id: 'spot-hasenleiser',
			circleId: 'circle-swim-de-cy',
			sport: 'swimming',
			name: 'Hallenbad Hasenleiser',
			city: 'Heidelberg',
			countryCode: 'DE',
			spotType: 'indoor_pool',
			lengthMeters: 25,
			defaultDistanceMeters: null,
			elevationGainMeters: null,
			notes:
				'25m indoor pool in Rohrbach with a fast lane (Schnellschwimmbahn), 27°C water (30°C Wed/Thu Warmbadetage), plus sauna.',
			createdBy: 'richard',
			createdAt: daysAgo(now, 40)
		},
		{
			id: 'spot-paphos-municipal',
			circleId: 'circle-swim-de-cy',
			sport: 'swimming',
			name: 'Paphos Municipal Pool',
			city: 'Paphos',
			countryCode: 'CY',
			spotType: 'outdoor_pool',
			lengthMeters: 50,
			defaultDistanceMeters: null,
			elevationGainMeters: null,
			notes: 'Sunlit 50m outdoor lanes — bring mirrored goggles after 09:00.',
			createdBy: 'paolo',
			createdAt: daysAgo(now, 42)
		},
		{
			id: 'spot-paphos-baths',
			circleId: 'circle-swim-de-cy',
			sport: 'swimming',
			name: 'Paphos Municipal Baths',
			city: 'Paphos',
			countryCode: 'CY',
			spotType: 'open_water',
			lengthMeters: null,
			defaultDistanceMeters: null,
			elevationGainMeters: null,
			notes: 'Stone steps straight into clear Kato Paphos salt water. Best before 08:00.',
			createdBy: 'paolo',
			createdAt: daysAgo(now, 38)
		},

		// Running Spots
		{
			id: 'spot-neckarwiese',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			name: 'Neckarwiese & Alte Brücke',
			city: 'Heidelberg',
			countryCode: 'DE',
			spotType: 'road',
			lengthMeters: null,
			defaultDistanceMeters: 8000,
			elevationGainMeters: 45,
			notes: 'Flat river out-and-back with morning mist over the Neckar.',
			createdBy: 'richard',
			createdAt: daysAgo(now, 35)
		},
		{
			id: 'spot-mainufer',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			name: 'Mainufer Promenade',
			city: 'Frankfurt',
			countryCode: 'DE',
			spotType: 'road',
			lengthMeters: null,
			defaultDistanceMeters: 10_000,
			elevationGainMeters: 35,
			notes: 'Wide riverside loop from Eiserner Steg past Westhafen — unbeatable sunrise skyline.',
			createdBy: 'ben',
			createdAt: daysAgo(now, 33)
		},
		{
			id: 'spot-stadtwald-ffm',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			name: 'Frankfurter Stadtwald',
			city: 'Frankfurt',
			countryCode: 'DE',
			spotType: 'trail',
			lengthMeters: null,
			defaultDistanceMeters: 12_000,
			elevationGainMeters: 110,
			notes: 'Shaded soft-surface forest trails — great when the city gets warm.',
			createdBy: 'ben',
			createdAt: daysAgo(now, 29)
		},
		{
			id: 'spot-genneper-parken',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			name: 'Genneper Parken Loop',
			city: 'Eindhoven',
			countryCode: 'NL',
			spotType: 'park',
			lengthMeters: null,
			defaultDistanceMeters: 8500,
			elevationGainMeters: 20,
			notes: 'Green paths along the Dommel and Tongelreep streams right south of the center.',
			createdBy: 'hendrik',
			createdAt: daysAgo(now, 31)
		},

		// Cycling Spots
		{
			id: 'spot-koenigstuhl',
			circleId: 'circle-ride-hd-ka',
			sport: 'cycling',
			name: 'Königstuhl & Neckargemünd',
			city: 'Heidelberg',
			countryCode: 'DE',
			spotType: 'climb',
			lengthMeters: null,
			defaultDistanceMeters: 36_000,
			elevationGainMeters: 610,
			notes: 'Steady forest climb up to the tower, fast descent back along the Neckar.',
			createdBy: 'richard',
			createdAt: daysAgo(now, 36)
		},
		{
			id: 'spot-odenwald-loop',
			circleId: 'circle-ride-hd-ka',
			sport: 'cycling',
			name: 'Odenwald Valley Loop',
			city: 'Heidelberg',
			countryCode: 'DE',
			spotType: 'road_ride',
			lengthMeters: null,
			defaultDistanceMeters: 58_000,
			elevationGainMeters: 740,
			notes: 'Quiet rolling tarmac through Wilhelmsfeld and Schönau.',
			createdBy: 'richard',
			createdAt: daysAgo(now, 28)
		},
		{
			id: 'spot-hardtwald-gravel',
			circleId: 'circle-ride-hd-ka',
			sport: 'cycling',
			name: 'Hardtwald & Ettlingen Loop',
			city: 'Karlsruhe',
			countryCode: 'DE',
			spotType: 'gravel',
			lengthMeters: null,
			defaultDistanceMeters: 48_000,
			elevationGainMeters: 320,
			notes: 'Fast pine-forest avenues out of Karlsruhe Schlossgarten, espresso in Ettlingen.',
			createdBy: 'ines',
			createdAt: daysAgo(now, 34)
		},
		{
			id: 'spot-rhine-dyke-ka',
			circleId: 'circle-ride-hd-ka',
			sport: 'cycling',
			name: 'Rhine Dyke South',
			city: 'Karlsruhe',
			countryCode: 'DE',
			spotType: 'road_ride',
			lengthMeters: null,
			defaultDistanceMeters: 64_000,
			elevationGainMeters: 160,
			notes: 'Smooth flat rollers along the Rheindamm — dreamy with a northerly tailwind.',
			createdBy: 'ines',
			createdAt: daysAgo(now, 26)
		}
	];

	const sessions: Session[] = [
		// =========================
		// SWIMMING (59.8 / 63 km)
		// =========================
		{
			id: 'swim-1',
			circleId: 'circle-swim-de-cy',
			sport: 'swimming',
			userId: 'paolo',
			spotId: 'spot-paphos-baths',
			spotNameSnapshot: 'Paphos Municipal Baths',
			citySnapshot: 'Paphos',
			occurredAt: hoursAgo(now, 3),
			distanceMeters: 2200,
			lanesCount: null,
			durationMinutes: 46,
			waterTempC: 24,
			elevationGainMeters: null,
			airTempC: 27,
			weatherCode: 0,
			vibe: 'sun_drenched',
			note: 'Glass-flat Mediterranean off Kato Paphos at 07:30. Clear all the way to the seabed.',
			photoRef: cyprusSeaImg,
			reactions: {
				'☀️': ['richard'],
				'🌊': ['richard']
			},
			comments: [
				{
					id: 'cmt-swim-1',
					userId: 'richard',
					body: 'Unfairly idyllic. Packing my goggles for Hasenleiser after work.',
					createdAt: hoursAgo(now, 2)
				}
			],
			pendingSync: false,
			createdAt: hoursAgo(now, 3)
		},
		{
			id: 'swim-2',
			circleId: 'circle-swim-de-cy',
			sport: 'swimming',
			userId: 'richard',
			spotId: 'spot-aqwa-freibad',
			spotNameSnapshot: 'AQWA Freibad',
			citySnapshot: 'Walldorf',
			occurredAt: isoWeekDay(lastWeekStart, 2, 7),
			distanceMeters: 1800,
			lanesCount: 36,
			durationMinutes: 38,
			waterTempC: 24,
			elevationGainMeters: null,
			airTempC: 17,
			weatherCode: 2,
			vibe: 'smooth',
			note: 'Crisp morning 50m Olympiabecken session. Calm water and open lanes.',
			photoRef: freibadMorningImg,
			reactions: {
				'🏊': ['paolo'],
				'🍟': ['paolo']
			},
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(lastWeekStart, 2, 7)
		},
		{
			id: 'swim-3',
			circleId: 'circle-swim-de-cy',
			sport: 'swimming',
			userId: 'paolo',
			spotId: 'spot-paphos-municipal',
			spotNameSnapshot: 'Paphos Municipal Pool',
			citySnapshot: 'Paphos',
			occurredAt: isoWeekDay(lastWeekStart, 4, 6),
			distanceMeters: 2500,
			lanesCount: 50,
			durationMinutes: 51,
			waterTempC: 26,
			elevationGainMeters: null,
			airTempC: 28,
			weatherCode: 0,
			vibe: 'fast',
			note: '10 × 100m threshold set in the middle. Iced freddoccino by the harbor after.',
			photoRef: null,
			reactions: { '🔥': ['richard'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(lastWeekStart, 4, 6)
		},
		{
			id: 'swim-4',
			circleId: 'circle-swim-de-cy',
			sport: 'swimming',
			userId: 'richard',
			spotId: 'spot-hasenleiser',
			spotNameSnapshot: 'Hallenbad Hasenleiser',
			citySnapshot: 'Heidelberg',
			occurredAt: isoWeekDay(twoWeeksAgoStart, 3, 18),
			distanceMeters: 1500,
			lanesCount: 60,
			durationMinutes: 33,
			waterTempC: 27,
			elevationGainMeters: null,
			airTempC: 11,
			weatherCode: 61,
			vibe: 'meditative',
			note: 'Rainy evening in Rohrbach. Fast lane was wide open, sauna after.',
			photoRef: null,
			reactions: { '🌊': ['paolo'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(twoWeeksAgoStart, 3, 18)
		},
		{
			id: 'swim-5',
			circleId: 'circle-swim-de-cy',
			sport: 'swimming',
			userId: 'richard',
			spotId: 'spot-aqwa-freibad',
			spotNameSnapshot: 'AQWA Freibad',
			citySnapshot: 'Walldorf',
			occurredAt: isoWeekDay(threeWeeksAgoStart, 1, 7),
			distanceMeters: 25_200,
			lanesCount: 504,
			durationMinutes: null,
			waterTempC: 24,
			elevationGainMeters: null,
			airTempC: 21,
			weatherCode: 1,
			vibe: 'smooth',
			note: 'Earlier season logbook import — summer 50m morning sets at AQWA.',
			photoRef: null,
			reactions: { '🏊': ['paolo'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(threeWeeksAgoStart, 1, 7)
		},
		{
			id: 'swim-6',
			circleId: 'circle-swim-de-cy',
			sport: 'swimming',
			userId: 'paolo',
			spotId: 'spot-paphos-municipal',
			spotNameSnapshot: 'Paphos Municipal Pool',
			citySnapshot: 'Paphos',
			occurredAt: isoWeekDay(threeWeeksAgoStart, 3, 7),
			distanceMeters: 26_600,
			lanesCount: 532,
			durationMinutes: null,
			waterTempC: 26,
			elevationGainMeters: null,
			airTempC: 29,
			weatherCode: 0,
			vibe: 'sun_drenched',
			note: 'Earlier season logbook import — first month swimming in Paphos.',
			photoRef: null,
			reactions: { '☀️': ['richard'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(threeWeeksAgoStart, 3, 7)
		},

		// =========================
		// RUNNING (174.1 / 200 km)
		// =========================
		{
			id: 'run-1',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			userId: 'ben',
			spotId: 'spot-mainufer',
			spotNameSnapshot: 'Mainufer Promenade',
			citySnapshot: 'Frankfurt',
			occurredAt: hoursAgo(now, 4),
			distanceMeters: 10_200,
			lanesCount: null,
			durationMinutes: 52,
			waterTempC: null,
			elevationGainMeters: 40,
			airTempC: 16,
			weatherCode: 1,
			vibe: 'runners_high',
			note: 'Golden sunrise along the Main before the bridges got busy. Fresh pretzels at the bakery after.',
			photoRef: frankfurtRunImg,
			reactions: {
				'🏃': ['richard', 'hendrik'],
				'🥐': ['richard']
			},
			comments: [
				{
					id: 'cmt-run-1',
					userId: 'hendrik',
					body: 'That Frankfurt light beats the Eindhoven drizzle this morning!',
					createdAt: hoursAgo(now, 2.5)
				}
			],
			pendingSync: false,
			createdAt: hoursAgo(now, 4)
		},
		{
			id: 'run-2',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			userId: 'hendrik',
			spotId: 'spot-genneper-parken',
			spotNameSnapshot: 'Genneper Parken Loop',
			citySnapshot: 'Eindhoven',
			occurredAt: hoursAgo(now, 19),
			distanceMeters: 8400,
			lanesCount: null,
			durationMinutes: 44,
			waterTempC: null,
			elevationGainMeters: 22,
			airTempC: 14,
			weatherCode: 61,
			vibe: 'rainy',
			note: 'Light Dutch drizzle along the Dommel, surprisingly peaceful once you stop dodging puddles.',
			photoRef: null,
			reactions: { '🌧️': ['ben', 'richard'] },
			comments: [],
			pendingSync: false,
			createdAt: hoursAgo(now, 19)
		},
		{
			id: 'run-3',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			userId: 'richard',
			spotId: 'spot-neckarwiese',
			spotNameSnapshot: 'Neckarwiese & Alte Brücke',
			citySnapshot: 'Heidelberg',
			occurredAt: isoWeekDay(lastWeekStart, 2, 7),
			distanceMeters: 9500,
			lanesCount: null,
			durationMinutes: 48,
			waterTempC: null,
			elevationGainMeters: 55,
			airTempC: 17,
			weatherCode: 2,
			vibe: 'tempo',
			note: 'Negative split back toward Alte Brücke. Legs felt snappy.',
			photoRef: null,
			reactions: { '⚡': ['ben'], '🔥': ['hendrik'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(lastWeekStart, 2, 7)
		},
		{
			id: 'run-4',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			userId: 'richard',
			spotId: 'spot-neckarwiese',
			spotNameSnapshot: 'Neckarwiese & Alte Brücke',
			citySnapshot: 'Heidelberg',
			occurredAt: isoWeekDay(lastWeekStart, 5, 8),
			distanceMeters: 8000,
			lanesCount: null,
			durationMinutes: 43,
			waterTempC: null,
			elevationGainMeters: 42,
			airTempC: 18,
			weatherCode: 0,
			vibe: 'easy',
			note: 'Easy Saturday shakeout before coffee.',
			photoRef: null,
			reactions: { '🏃': ['ben'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(lastWeekStart, 5, 8)
		},
		{
			id: 'run-5',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			userId: 'ben',
			spotId: 'spot-stadtwald-ffm',
			spotNameSnapshot: 'Frankfurter Stadtwald',
			citySnapshot: 'Frankfurt',
			occurredAt: isoWeekDay(lastWeekStart, 3, 17),
			distanceMeters: 12_000,
			lanesCount: null,
			durationMinutes: 64,
			waterTempC: null,
			elevationGainMeters: 115,
			airTempC: 19,
			weatherCode: 1,
			vibe: 'scenic',
			note: 'Quiet forest loop after work.',
			photoRef: null,
			reactions: { '🌲': ['hendrik'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(lastWeekStart, 3, 17)
		},
		{
			id: 'run-6',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			userId: 'ben',
			spotId: 'spot-mainufer',
			spotNameSnapshot: 'Mainufer Promenade',
			citySnapshot: 'Frankfurt',
			occurredAt: isoWeekDay(lastWeekStart, 6, 8),
			distanceMeters: 10_000,
			lanesCount: null,
			durationMinutes: 51,
			waterTempC: null,
			elevationGainMeters: 35,
			airTempC: 15,
			weatherCode: 2,
			vibe: 'easy',
			note: 'Sunday morning 10k.',
			photoRef: null,
			reactions: {},
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(lastWeekStart, 6, 8)
		},
		{
			id: 'run-7',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			userId: 'hendrik',
			spotId: 'spot-genneper-parken',
			spotNameSnapshot: 'Genneper Parken Loop',
			citySnapshot: 'Eindhoven',
			occurredAt: isoWeekDay(lastWeekStart, 1, 18),
			distanceMeters: 9000,
			lanesCount: null,
			durationMinutes: 46,
			waterTempC: null,
			elevationGainMeters: 20,
			airTempC: 15,
			weatherCode: 2,
			vibe: 'easy',
			note: 'Evening park loop.',
			photoRef: null,
			reactions: {},
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(lastWeekStart, 1, 18)
		},
		{
			id: 'run-8',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			userId: 'hendrik',
			spotId: 'spot-genneper-parken',
			spotNameSnapshot: 'Genneper Parken Loop',
			citySnapshot: 'Eindhoven',
			occurredAt: isoWeekDay(lastWeekStart, 5, 9),
			distanceMeters: 11_000,
			lanesCount: null,
			durationMinutes: 57,
			waterTempC: null,
			elevationGainMeters: 25,
			airTempC: 16,
			weatherCode: 1,
			vibe: 'runners_high',
			note: 'Longer weekend loop along the streams.',
			photoRef: null,
			reactions: { '🔥': ['richard'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(lastWeekStart, 5, 9)
		},
		{
			id: 'run-9',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			userId: 'richard',
			spotId: 'spot-neckarwiese',
			spotNameSnapshot: 'Neckarwiese & Alte Brücke',
			citySnapshot: 'Heidelberg',
			occurredAt: isoWeekDay(twoWeeksAgoStart, 2, 7),
			distanceMeters: 36_000,
			lanesCount: null,
			durationMinutes: null,
			waterTempC: null,
			elevationGainMeters: 190,
			airTempC: 16,
			weatherCode: 1,
			vibe: 'easy',
			note: 'Earlier month running logbook import.',
			photoRef: null,
			reactions: {},
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(twoWeeksAgoStart, 2, 7)
		},
		{
			id: 'run-10',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			userId: 'ben',
			spotId: 'spot-mainufer',
			spotNameSnapshot: 'Mainufer Promenade',
			citySnapshot: 'Frankfurt',
			occurredAt: isoWeekDay(twoWeeksAgoStart, 4, 7),
			distanceMeters: 32_000,
			lanesCount: null,
			durationMinutes: null,
			waterTempC: null,
			elevationGainMeters: 140,
			airTempC: 17,
			weatherCode: 2,
			vibe: 'scenic',
			note: 'Earlier month running logbook import.',
			photoRef: null,
			reactions: {},
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(twoWeeksAgoStart, 4, 7)
		},
		{
			id: 'run-11',
			circleId: 'circle-run-hd-ffm-ein',
			sport: 'running',
			userId: 'hendrik',
			spotId: 'spot-genneper-parken',
			spotNameSnapshot: 'Genneper Parken Loop',
			citySnapshot: 'Eindhoven',
			occurredAt: isoWeekDay(twoWeeksAgoStart, 5, 8),
			distanceMeters: 28_000,
			lanesCount: null,
			durationMinutes: null,
			waterTempC: null,
			elevationGainMeters: 70,
			airTempC: 15,
			weatherCode: 2,
			vibe: 'easy',
			note: 'Earlier month running logbook import.',
			photoRef: null,
			reactions: {},
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(twoWeeksAgoStart, 5, 8)
		},

		// =========================
		// CYCLING (478.5 / 550 km)
		// =========================
		{
			id: 'ride-1',
			circleId: 'circle-ride-hd-ka',
			sport: 'cycling',
			userId: 'ines',
			spotId: 'spot-hardtwald-gravel',
			spotNameSnapshot: 'Hardtwald & Ettlingen Loop',
			citySnapshot: 'Karlsruhe',
			occurredAt: hoursAgo(now, 5),
			distanceMeters: 48_500,
			lanesCount: null,
			durationMinutes: 110,
			waterTempC: null,
			elevationGainMeters: 330,
			airTempC: 19,
			weatherCode: 0,
			vibe: 'golden_hour',
			note: 'Crisp gravel through Hardtwald and a sunny espresso stop on the Ettlingen market square.',
			photoRef: karlsruheRideImg,
			reactions: {
				'🚴': ['richard'],
				'☕': ['richard']
			},
			comments: [
				{
					id: 'cmt-ride-1',
					userId: 'richard',
					body: 'Let’s meet halfway in Bruchsal for a coffee loop next Sunday!',
					createdAt: hoursAgo(now, 3.5)
				}
			],
			pendingSync: false,
			createdAt: hoursAgo(now, 5)
		},
		{
			id: 'ride-2',
			circleId: 'circle-ride-hd-ka',
			sport: 'cycling',
			userId: 'richard',
			spotId: 'spot-koenigstuhl',
			spotNameSnapshot: 'Königstuhl & Neckargemünd',
			citySnapshot: 'Heidelberg',
			occurredAt: isoWeekDay(lastWeekStart, 3, 16),
			distanceMeters: 36_000,
			lanesCount: null,
			durationMinutes: 94,
			waterTempC: null,
			elevationGainMeters: 615,
			airTempC: 18,
			weatherCode: 2,
			vibe: 'climby',
			note: 'After-work climb up Königstuhl. Worth it for the sunset view over the Rhine plain.',
			photoRef: null,
			reactions: { '⛰️': ['ines'], '🔥': ['ines'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(lastWeekStart, 3, 16)
		},
		{
			id: 'ride-3',
			circleId: 'circle-ride-hd-ka',
			sport: 'cycling',
			userId: 'ines',
			spotId: 'spot-rhine-dyke-ka',
			spotNameSnapshot: 'Rhine Dyke South',
			citySnapshot: 'Karlsruhe',
			occurredAt: isoWeekDay(lastWeekStart, 5, 9),
			distanceMeters: 64_000,
			lanesCount: null,
			durationMinutes: 138,
			waterTempC: null,
			elevationGainMeters: 165,
			airTempC: 20,
			weatherCode: 0,
			vibe: 'tailwind',
			note: 'Effortless tailwind all the way back to Karlsruhe.',
			photoRef: null,
			reactions: { '💨': ['richard'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(lastWeekStart, 5, 9)
		},
		{
			id: 'ride-4',
			circleId: 'circle-ride-hd-ka',
			sport: 'cycling',
			userId: 'richard',
			spotId: 'spot-odenwald-loop',
			spotNameSnapshot: 'Odenwald Valley Loop',
			citySnapshot: 'Heidelberg',
			occurredAt: isoWeekDay(twoWeeksAgoStart, 5, 8),
			distanceMeters: 168_000,
			lanesCount: null,
			durationMinutes: null,
			waterTempC: null,
			elevationGainMeters: 1850,
			airTempC: 17,
			weatherCode: 1,
			vibe: 'coffee_spin',
			note: 'Earlier season cycling logbook import — spring Odenwald loops.',
			photoRef: null,
			reactions: { '🚴': ['ines'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(twoWeeksAgoStart, 5, 8)
		},
		{
			id: 'ride-5',
			circleId: 'circle-ride-hd-ka',
			sport: 'cycling',
			userId: 'ines',
			spotId: 'spot-hardtwald-gravel',
			spotNameSnapshot: 'Hardtwald & Ettlingen Loop',
			citySnapshot: 'Karlsruhe',
			occurredAt: isoWeekDay(twoWeeksAgoStart, 6, 9),
			distanceMeters: 162_000,
			lanesCount: null,
			durationMinutes: null,
			waterTempC: null,
			elevationGainMeters: 980,
			airTempC: 19,
			weatherCode: 0,
			vibe: 'golden_hour',
			note: 'Earlier season cycling logbook import — Karlsruhe & Kraichgau rides.',
			photoRef: null,
			reactions: { '☀️': ['richard'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(twoWeeksAgoStart, 6, 9)
		}
	];

	const pings: Ping[] = [
		{
			id: 'ping-swim-1',
			circleId: 'circle-swim-de-cy',
			userId: 'paolo',
			presetKey: 'your_turn',
			message: 'Just finished — your turn! 🌊',
			acknowledgedBy: [],
			expiresAt: new Date(now.getTime() + 9 * 3600_000).toISOString(),
			createdAt: hoursAgo(now, 2.5)
		},
		{
			id: 'ping-run-1',
			circleId: 'circle-run-hd-ffm-ein',
			userId: 'ben',
			presetKey: 'heading_out',
			message: 'Lacing up for Mainufer — who else is out today? 👟',
			acknowledgedBy: ['hendrik'],
			expiresAt: new Date(now.getTime() + 8 * 3600_000).toISOString(),
			createdAt: hoursAgo(now, 3.5)
		},
		{
			id: 'ping-ride-1',
			circleId: 'circle-ride-hd-ka',
			userId: 'ines',
			presetKey: 'your_turn',
			message: 'Coffee spin this weekend? ☕',
			acknowledgedBy: [],
			expiresAt: new Date(now.getTime() + 10 * 3600_000).toISOString(),
			createdAt: hoursAgo(now, 2)
		}
	];

	const rhythmPauses: RhythmPause[] = [
		{
			id: 'pause-swim-1',
			circleId: 'circle-swim-de-cy',
			userId: 'paolo',
			weekStart: twoWeeksAgoStart,
			reason: 'Unpacking boxes in the Paphos flat',
			createdAt: daysAgo(now, 14)
		}
	];

	const challenges: Challenge[] = [
		{
			id: 'challenge-swim-coop',
			circleId: 'circle-swim-de-cy',
			createdBy: 'richard',
			title: 'Swim 8 km together this week',
			mode: 'coop',
			metric: 'distance_meters',
			targetValue: 8000,
			startsAt: daysAgo(now, 3, 0),
			endsAt: new Date(now.getTime() + 4 * 24 * 3600_000).toISOString(),
			createdAt: daysAgo(now, 3, 0)
		},
		{
			id: 'challenge-swim-duel-past',
			circleId: 'circle-swim-de-cy',
			createdBy: 'paolo',
			title: 'Last weekend meter duel',
			mode: 'duel',
			metric: 'distance_meters',
			targetValue: null,
			startsAt: daysAgo(now, 9, 0),
			endsAt: daysAgo(now, 4, 23),
			createdAt: daysAgo(now, 9, 0)
		},
		{
			id: 'challenge-run-coop',
			circleId: 'circle-run-hd-ffm-ein',
			createdBy: 'ben',
			title: 'Run 45 km across all three cities',
			mode: 'coop',
			metric: 'distance_meters',
			targetValue: 45_000,
			startsAt: daysAgo(now, 3, 0),
			endsAt: new Date(now.getTime() + 4 * 24 * 3600_000).toISOString(),
			createdAt: daysAgo(now, 3, 0)
		},
		{
			id: 'challenge-ride-coop',
			circleId: 'circle-ride-hd-ka',
			createdBy: 'ines',
			title: 'Ride 120 km together this week',
			mode: 'coop',
			metric: 'distance_meters',
			targetValue: 120_000,
			startsAt: daysAgo(now, 3, 0),
			endsAt: new Date(now.getTime() + 4 * 24 * 3600_000).toISOString(),
			createdAt: daysAgo(now, 3, 0)
		}
	];

	return {
		circles,
		spots,
		sessions,
		pings,
		challenges,
		rhythmPauses,
		activeCircleId: 'circle-swim-de-cy',
		activeUserId: 'richard'
	};
}
