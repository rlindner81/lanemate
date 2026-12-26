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
		name: 'Germany ↔ Cyprus',
		memberIds: ['richard', 'paolo'],
		members: {
			richard: {
				id: 'richard',
				displayName: 'Richard',
				initials: 'RL',
				homeCity: 'Munich',
				countryCode: 'DE',
				timezone: 'Europe/Berlin',
				accentKey: 'pool',
				weeklyTargetSwims: 1,
				quietHoursStart: 22,
				quietHoursEnd: 7,
				currentWeather: {
					airTempC: 19,
					weatherCode: 2
				}
			},
			paolo: {
				id: 'paolo',
				displayName: 'Paolo',
				initials: 'PA',
				homeCity: 'Limassol',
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
			id: 'pool-dantebad',
			name: 'Dantebad',
			city: 'Munich',
			countryCode: 'DE',
			poolType: 'outdoor_pool',
			lengthMeters: 50,
			notes: 'Heated outdoor 50m lane — steamy and peaceful before 08:30.',
			createdBy: 'richard',
			createdAt: daysAgo(now, 45)
		},
		{
			id: 'pool-nordbad',
			name: 'Nordbad',
			city: 'Munich',
			countryCode: 'DE',
			poolType: 'indoor_pool',
			lengthMeters: 25,
			notes: 'Lane 3 is usually calm after 18:30. Concrete roof kills cell signal.',
			createdBy: 'richard',
			createdAt: daysAgo(now, 40)
		},
		{
			id: 'pool-limassol-olympic',
			name: 'Limassol Olympic Pool',
			city: 'Limassol',
			countryCode: 'CY',
			poolType: 'outdoor_pool',
			lengthMeters: 50,
			notes: 'Bright glare after 09:00 — bring mirrored goggles.',
			createdBy: 'paolo',
			createdAt: daysAgo(now, 42)
		},
		{
			id: 'pool-ladys-mile',
			name: "Lady's Mile Sea",
			city: 'Limassol',
			countryCode: 'CY',
			poolType: 'open_water',
			lengthMeters: null,
			notes: 'Crystal-clear morning salt water. Swim along the yellow buoys.',
			createdBy: 'paolo',
			createdAt: daysAgo(now, 38)
		}
	];

	// Historical baseline swims spread across prior weeks so:
	// - Total combined distance is ~59,800 m (just 3.2 km shy of Crossing Lake Constance 63 km!)
	// - Weekly Wave is at 3 consecutive weeks (Paolo already swam this week; Richard's next swim extends it to 4!)
	const swims: Swim[] = [
		{
			id: 'swim-1',
			userId: 'paolo',
			poolId: 'pool-ladys-mile',
			poolNameSnapshot: "Lady's Mile Sea",
			citySnapshot: 'Limassol',
			swamAt: hoursAgo(now, 3),
			distanceMeters: 2200,
			lanesCount: null,
			durationMinutes: 46,
			waterTempC: 24,
			airTempC: 27,
			weatherCode: 0,
			vibe: 'sun_drenched',
			note: 'Glass-flat Mediterranean at 07:30. Saw two sea turtles past the outer buoy.',
			photoRef: '/demo/cyprus-sea.svg',
			reactions: {
				'☀️': ['richard'],
				'🌊': ['richard']
			},
			comments: [
				{
					id: 'cmt-1',
					userId: 'richard',
					body: 'Unfairly idyllic. Packing my goggles for Dantebad after work.',
					createdAt: hoursAgo(now, 2)
				}
			],
			pendingSync: false,
			createdAt: hoursAgo(now, 3)
		},
		{
			id: 'swim-2',
			userId: 'richard',
			poolId: 'pool-dantebad',
			poolNameSnapshot: 'Dantebad',
			citySnapshot: 'Munich',
			swamAt: isoWeekDay(lastWeekStart, 2, 7),
			distanceMeters: 1800,
			lanesCount: 36,
			durationMinutes: 38,
			waterTempC: 25,
			airTempC: 16,
			weatherCode: 2,
			vibe: 'smooth',
			note: 'Crisp morning air over the heated 50m lane. Had lane 4 completely to myself.',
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
			poolId: 'pool-limassol-olympic',
			poolNameSnapshot: 'Limassol Olympic Pool',
			citySnapshot: 'Limassol',
			swamAt: isoWeekDay(lastWeekStart, 4, 6),
			distanceMeters: 2500,
			lanesCount: 50,
			durationMinutes: 51,
			waterTempC: 26,
			airTempC: 28,
			weatherCode: 0,
			vibe: 'fast',
			note: '10 × 100m threshold set in the middle. Espresso on the terrace after.',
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
			poolId: 'pool-nordbad',
			poolNameSnapshot: 'Nordbad',
			citySnapshot: 'Munich',
			swamAt: isoWeekDay(twoWeeksAgoStart, 3, 18),
			distanceMeters: 1500,
			lanesCount: 60,
			durationMinutes: 33,
			waterTempC: 26,
			airTempC: 12,
			weatherCode: 61,
			vibe: 'meditative',
			note: 'Rainy evening indoor session. Steady pull-buoy rhythm.',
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
			poolId: 'pool-dantebad',
			poolNameSnapshot: 'Dantebad',
			citySnapshot: 'Munich',
			swamAt: isoWeekDay(threeWeeksAgoStart, 1, 7),
			distanceMeters: 25_200,
			lanesCount: 504,
			durationMinutes: null,
			waterTempC: 24,
			airTempC: 21,
			weatherCode: 1,
			vibe: 'smooth',
			note: 'Earlier season logbook import — Munich summer sets.',
			photoRef: null,
			reactions: { '🏊': ['paolo'] },
			comments: [],
			pendingSync: false,
			createdAt: isoWeekDay(threeWeeksAgoStart, 1, 7)
		},
		{
			id: 'swim-6',
			userId: 'paolo',
			poolId: 'pool-limassol-olympic',
			poolNameSnapshot: 'Limassol Olympic Pool',
			citySnapshot: 'Limassol',
			swamAt: isoWeekDay(threeWeeksAgoStart, 3, 7),
			distanceMeters: 26_600,
			lanesCount: 532,
			durationMinutes: null,
			waterTempC: 26,
			airTempC: 29,
			weatherCode: 0,
			vibe: 'sun_drenched',
			note: 'Earlier season logbook import — first month in Cyprus.',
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
			reason: 'Moving boxes into the Limassol flat',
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
