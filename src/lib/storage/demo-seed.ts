import { getLocalIsoWeekStart, shiftIsoWeekStart } from '$lib/domain/wave';
import type { Challenge, Lane, Pool, Splash, Swim, WavePause } from '$lib/domain/types';

export interface DemoSeedState {
	lane: Lane;
	pools: Pool[];
	swims: Swim[];
	splashes: Splash[];
	challenges: Challenge[];
	wavePauses: WavePause[];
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

	const lane: Lane = {
		id: 'lane-de-cy',
		name: 'Heidelberg ↔ Paphos',
		memberIds: ['richard', 'paolo'],
		members: {
			richard: {
				id: 'richard',
				displayName: 'Richard',
				initials: 'RL',
				homeCity: 'Heidelberg',
				countryCode: 'DE',
				timezone: 'Europe/Berlin',
				accentKey: 'pool',
				weeklyTargetSwims: 1,
				quietHoursStart: 22,
				quietHoursEnd: 7,
				currentWeather: {
					airTempC: 18,
					weatherCode: 2
				}
			},
			paolo: {
				id: 'paolo',
				displayName: 'Paolo',
				initials: 'PA',
				homeCity: 'Paphos',
				countryCode: 'CY',
				timezone: 'Asia/Nicosia',
				accentKey: 'sun',
				weeklyTargetSwims: 1,
				quietHoursStart: 23,
				quietHoursEnd: 7,
				currentWeather: {
					airTempC: 27,
					weatherCode: 0
				}
			}
		},
		activeCrossingId: 'germany_to_cyprus'
	};

	const pools: Pool[] = [
		{
			id: 'pool-aqwa-freibad',
			name: 'AQWA Freibad',
			city: 'Walldorf',
			countryCode: 'DE',
			poolType: 'outdoor_pool',
			lengthMeters: 50,
			notes:
				'50m Olympic outdoor pool (May–Sept, early swim from 07:00) right next to the natural Badesee.',
			createdBy: 'richard',
			createdAt: daysAgo(now, 45)
		},
		{
			id: 'pool-hasenleiser',
			name: 'Hallenbad Hasenleiser',
			city: 'Heidelberg',
			countryCode: 'DE',
			poolType: 'indoor_pool',
			lengthMeters: 25,
			notes:
				'25m indoor pool in Rohrbach with a fast lane (Schnellschwimmbahn), 27°C water (30°C Wed/Thu Warmbadetage), plus sauna.',
			createdBy: 'richard',
			createdAt: daysAgo(now, 40)
		},
		{
			id: 'pool-paphos-municipal',
			name: 'Paphos Municipal Pool',
			city: 'Paphos',
			countryCode: 'CY',
			poolType: 'outdoor_pool',
			lengthMeters: 50,
			notes: 'Sunlit 50m outdoor lanes — bring mirrored goggles after 09:00.',
			createdBy: 'paolo',
			createdAt: daysAgo(now, 42)
		},
		{
			id: 'pool-paphos-baths',
			name: 'Paphos Municipal Baths',
			city: 'Paphos',
			countryCode: 'CY',
			poolType: 'open_water',
			lengthMeters: null,
			notes: 'Stone steps straight into clear Kato Paphos salt water. Best before 08:00.',
			createdBy: 'paolo',
			createdAt: daysAgo(now, 38)
		}
	];

	// Historical baseline swims spread across prior ISO weeks so:
	// - Total combined distance is 59.8 km (just 3.2 km shy of Crossing Lake Constance 63 km)
	// - Weekly Wave is at 3 consecutive weeks (Paolo already swam this week; Richard's next swim extends it to 4)
	const swims: Swim[] = [
		{
			id: 'swim-1',
			userId: 'paolo',
			poolId: 'pool-paphos-baths',
			poolNameSnapshot: 'Paphos Municipal Baths',
			citySnapshot: 'Paphos',
			swamAt: hoursAgo(now, 3),
			distanceMeters: 2200,
			lanesCount: null,
			durationMinutes: 46,
			waterTempC: 24,
			airTempC: 27,
			weatherCode: 0,
			vibe: 'sun_drenched',
			note: 'Glass-flat Mediterranean off Kato Paphos at 07:30. Clear all the way to the seabed.',
			photoRef: '/demo/cyprus-sea.svg',
			reactions: {
				'☀️': ['richard'],
				'🌊': ['richard']
			},
			comments: [
				{
					id: 'cmt-1',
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
			userId: 'richard',
			poolId: 'pool-aqwa-freibad',
			poolNameSnapshot: 'AQWA Freibad',
			citySnapshot: 'Walldorf',
			swamAt: isoWeekDay(lastWeekStart, 2, 7),
			distanceMeters: 1800,
			lanesCount: 36,
			durationMinutes: 38,
			waterTempC: 24,
			airTempC: 17,
			weatherCode: 2,
			vibe: 'smooth',
			note: 'Crisp morning 50m Olympiabecken session. Calm water and open lanes.',
			photoRef: '/demo/freibad-morning.svg',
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
			userId: 'paolo',
			poolId: 'pool-paphos-municipal',
			poolNameSnapshot: 'Paphos Municipal Pool',
			citySnapshot: 'Paphos',
			swamAt: isoWeekDay(lastWeekStart, 4, 6),
			distanceMeters: 2500,
			lanesCount: 50,
			durationMinutes: 51,
			waterTempC: 26,
			airTempC: 28,
			weatherCode: 0,
			vibe: 'fast',
			note: '10 × 100m threshold set in the middle. Iced freddoccino by the harbor after.',
			photoRef: null,
			reactions: {
				'🔥': ['richard']
			},
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(lastWeekStart, 4, 6)
		},
		{
			id: 'swim-4',
			userId: 'richard',
			poolId: 'pool-hasenleiser',
			poolNameSnapshot: 'Hallenbad Hasenleiser',
			citySnapshot: 'Heidelberg',
			swamAt: isoWeekDay(twoWeeksAgoStart, 3, 18),
			distanceMeters: 1500,
			lanesCount: 60,
			durationMinutes: 33,
			waterTempC: 27,
			airTempC: 11,
			weatherCode: 61,
			vibe: 'meditative',
			note: 'Rainy evening in Rohrbach. Fast lane was wide open, sauna after.',
			photoRef: null,
			reactions: {
				'🌊': ['paolo']
			},
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(twoWeeksAgoStart, 3, 18)
		},
		// Earlier season volume so Crossing progress sits right near Lake Constance (59.8 / 63 km)
		{
			id: 'swim-5',
			userId: 'richard',
			poolId: 'pool-aqwa-freibad',
			poolNameSnapshot: 'AQWA Freibad',
			citySnapshot: 'Walldorf',
			swamAt: isoWeekDay(threeWeeksAgoStart, 1, 7),
			distanceMeters: 25_200,
			lanesCount: 504,
			durationMinutes: null,
			waterTempC: 24,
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
			userId: 'paolo',
			poolId: 'pool-paphos-municipal',
			poolNameSnapshot: 'Paphos Municipal Pool',
			citySnapshot: 'Paphos',
			swamAt: isoWeekDay(threeWeeksAgoStart, 3, 7),
			distanceMeters: 26_600,
			lanesCount: 532,
			durationMinutes: null,
			waterTempC: 26,
			airTempC: 29,
			weatherCode: 0,
			vibe: 'sun_drenched',
			note: 'Earlier season logbook import — first month swimming in Paphos.',
			photoRef: null,
			reactions: { '☀️': ['richard'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(threeWeeksAgoStart, 3, 7)
		}
	];

	const splashes: Splash[] = [
		{
			id: 'splash-1',
			userId: 'paolo',
			presetKey: 'your_turn',
			message: 'Just finished — your turn! 🌊',
			acknowledgedBy: [],
			expiresAt: new Date(now.getTime() + 9 * 3600_000).toISOString(),
			createdAt: hoursAgo(now, 2.5)
		}
	];

	const wavePauses: WavePause[] = [
		{
			id: 'pause-1',
			userId: 'paolo',
			weekStart: twoWeeksAgoStart,
			reason: 'Unpacking boxes in the Paphos flat',
			createdAt: daysAgo(now, 14)
		}
	];

	const challenges: Challenge[] = [
		{
			id: 'challenge-coop-1',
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
			id: 'challenge-duel-past',
			createdBy: 'paolo',
			title: 'Last weekend meter duel',
			mode: 'duel',
			metric: 'distance_meters',
			targetValue: null,
			startsAt: daysAgo(now, 9, 0),
			endsAt: daysAgo(now, 4, 23),
			createdAt: daysAgo(now, 9, 0)
		}
	];

	return {
		lane,
		pools,
		swims,
		splashes,
		challenges,
		wavePauses,
		activeUserId: 'richard'
	};
}
