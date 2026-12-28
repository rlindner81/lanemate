import type { Sport, SpotType } from './types';

export interface CrossingMilestone {
	id: string;
	title: string;
	subtitle: string;
	targetMeters: number;
}

export interface VibeOption {
	key: string;
	label: string;
}

export interface ReactionOption {
	emoji: string;
	label: string;
}

export interface PingPreset {
	key: string;
	shortLabel: string;
	message: string;
}

export interface SpotTypeOption {
	value: SpotType;
	label: string;
}

export interface SportConfig {
	id: Sport;
	label: string;
	shortLabel: string;
	noun: string;
	nounPlural: string;
	pastVerb: string;
	actionTitle: string;
	feedTitle: string;
	spotsTabLabel: string;
	spotbookTitle: string;
	spotbookSubtitle: string;
	spotNoun: string;
	pingName: string;
	pingBackLabel: string;
	pingPlaceholder: string;
	rhythmName: string;
	offlineToast: string;
	offlineBanner: string;
	offlineSavedBadge: string;
	offlineCta: string;
	emptyFeedCopy: string;
	notePlaceholder: string;
	photoLabel: string;
	defaultDistanceMeters: number;
	minDistanceMeters: number;
	maxDistanceMeters: number;
	quickDistancePresetsMeters: ReadonlyArray<{ label: string; meters: number }>;
	stepperDeltasMeters: ReadonlyArray<{ label: string; delta: number }>;
	challengeDefaultTargetMeters: number;
	challengeTitlePlaceholderCoop: string;
	challengeTitlePlaceholderDuel: string;
	vibes: ReadonlyArray<VibeOption>;
	reactions: ReadonlyArray<ReactionOption>;
	pingPresets: ReadonlyArray<PingPreset>;
	spotTypes: ReadonlyArray<SpotTypeOption>;
	crossingMilestones: ReadonlyArray<CrossingMilestone>;
}

export const SPORTS_ORDER: ReadonlyArray<Sport> = ['swimming', 'running', 'cycling'];

export const SPORT_CONFIG: Record<Sport, SportConfig> = {
	swimming: {
		id: 'swimming',
		label: 'Swimming',
		shortLabel: 'Swim',
		noun: 'swim',
		nounPlural: 'swims',
		pastVerb: 'Swam',
		actionTitle: 'Log Swim',
		feedTitle: 'Swim Postcards',
		spotsTabLabel: 'Pools',
		spotbookTitle: 'Poolbook',
		spotbookSubtitle: 'Saved lanes and open-water spots across your circle.',
		spotNoun: 'pool',
		pingName: 'Splash',
		pingBackLabel: 'Splash back',
		pingPlaceholder: 'e.g. Heading to Hasenleiser in 20 min…',
		rhythmName: 'Weekly Wave',
		offlineToast: 'Saved poolside — will sync when you’re back online.',
		offlineBanner: 'Poolside offline mode — new swims save locally',
		offlineSavedBadge: 'Saved poolside — will sync when online',
		offlineCta: 'Save Poolside (Offline)',
		emptyFeedCopy: 'The water is calm. Log your first swim to get the circle moving.',
		notePlaceholder: 'How was the water today?',
		photoLabel: 'Attach poolside photo',
		defaultDistanceMeters: 1500,
		minDistanceMeters: 25,
		maxDistanceMeters: 50_000,
		quickDistancePresetsMeters: [
			{ label: '1,000 m', meters: 1000 },
			{ label: '1,500 m', meters: 1500 },
			{ label: '2,000 m', meters: 2000 },
			{ label: '3,000 m', meters: 3000 }
		],
		stepperDeltasMeters: [
			{ label: '-100', delta: -100 },
			{ label: '+100', delta: 100 },
			{ label: '+250', delta: 250 },
			{ label: '+500', delta: 500 }
		],
		challengeDefaultTargetMeters: 10_000,
		challengeTitlePlaceholderCoop: 'e.g. Swim 10 km together this week',
		challengeTitlePlaceholderDuel: 'e.g. Most meters this weekend',
		vibes: [
			{ key: 'smooth', label: 'Smooth' },
			{ key: 'sun_drenched', label: 'Sun-drenched' },
			{ key: 'tough', label: 'Tough' },
			{ key: 'freezing', label: 'Freezing' },
			{ key: 'fast', label: 'Fast' },
			{ key: 'meditative', label: 'Meditative' }
		],
		reactions: [
			{ emoji: '🏊', label: 'Nice set' },
			{ emoji: '🥶', label: 'Cold water respect' },
			{ emoji: '☀️', label: 'Jealous of that sun' },
			{ emoji: '🍟', label: 'Earned the Freibad fries' },
			{ emoji: '🌊', label: 'Great vibe' },
			{ emoji: '🔥', label: 'Strong swim' }
		],
		pingPresets: [
			{ key: 'heading_out', shortLabel: '🥽 Going in', message: 'Packing my goggles 🥽' },
			{
				key: 'your_turn',
				shortLabel: '🌊 Your turn',
				message: 'Just finished — your turn! 🌊'
			},
			{
				key: 'check_in',
				shortLabel: '👀 Pool check?',
				message: 'Pool check — you swimming this week? 👀'
			}
		],
		spotTypes: [
			{ value: 'outdoor_pool', label: 'Outdoor Pool' },
			{ value: 'indoor_pool', label: 'Indoor Pool' },
			{ value: 'open_water', label: 'Open Water' }
		],
		crossingMilestones: [
			{
				id: 'warm_up_lap',
				title: 'Warm-Up Lap',
				subtitle: 'Getting the circle moving together',
				targetMeters: 10_000
			},
			{
				id: 'bodensee',
				title: 'Crossing Lake Constance',
				subtitle: 'Bregenz to Bodman across the Bodensee',
				targetMeters: 63_000
			},
			{
				id: 'cyprus_coast',
				title: 'Cyprus Coastline Loop',
				subtitle: 'Paphos to Limassol and back along the salt',
				targetMeters: 150_000
			},
			{
				id: 'across_the_alps',
				title: 'Across the Alps',
				subtitle: 'Heidelberg south over the Alps to the Adriatic',
				targetMeters: 350_000
			},
			{
				id: 'adriatic_hop',
				title: 'The Adriatic Hop',
				subtitle: 'Down the coast toward the Aegean',
				targetMeters: 800_000
			},
			{
				id: 'germany_to_cyprus',
				title: 'Germany to Cyprus',
				subtitle: 'The full 2,500 km distance between your lanes',
				targetMeters: 2_500_000
			}
		]
	},

	running: {
		id: 'running',
		label: 'Running',
		shortLabel: 'Run',
		noun: 'run',
		nounPlural: 'runs',
		pastVerb: 'Ran',
		actionTitle: 'Log Run',
		feedTitle: 'Run Postcards',
		spotsTabLabel: 'Routes',
		spotbookTitle: 'Run Routes',
		spotbookSubtitle: 'Saved river paths, trails, and park loops across your cities.',
		spotNoun: 'route',
		pingName: 'Stride Ping',
		pingBackLabel: 'Ping back',
		pingPlaceholder: 'e.g. Heading to Mainufer in 15 min…',
		rhythmName: 'Weekly Stride',
		offlineToast: 'Saved trailside — will sync when you’re back online.',
		offlineBanner: 'Trailside offline mode — new runs save locally',
		offlineSavedBadge: 'Saved trailside — will sync when online',
		offlineCta: 'Save Trailside (Offline)',
		emptyFeedCopy: 'Laces are quiet. Log your first run to start the shared trail.',
		notePlaceholder: 'How did the legs feel today?',
		photoLabel: 'Attach trail or post-run photo',
		defaultDistanceMeters: 8000,
		minDistanceMeters: 500,
		maxDistanceMeters: 100_000,
		quickDistancePresetsMeters: [
			{ label: '5 km', meters: 5000 },
			{ label: '8 km', meters: 8000 },
			{ label: '10 km', meters: 10_000 },
			{ label: '15 km', meters: 15_000 }
		],
		stepperDeltasMeters: [
			{ label: '-1 km', delta: -1000 },
			{ label: '+0.5 km', delta: 500 },
			{ label: '+1 km', delta: 1000 },
			{ label: '+2 km', delta: 2000 }
		],
		challengeDefaultTargetMeters: 45_000,
		challengeTitlePlaceholderCoop: 'e.g. Run 45 km together this week',
		challengeTitlePlaceholderDuel: 'e.g. Most km this weekend',
		vibes: [
			{ key: 'easy', label: 'Easy' },
			{ key: 'runners_high', label: "Runner's High" },
			{ key: 'tempo', label: 'Tempo' },
			{ key: 'gritty', label: 'Gritty' },
			{ key: 'rainy', label: 'Rainy' },
			{ key: 'scenic', label: 'Scenic' }
		],
		reactions: [
			{ emoji: '🏃', label: 'Strong run' },
			{ emoji: '🌧️', label: 'Rain runner respect' },
			{ emoji: '⚡', label: 'Quick pace' },
			{ emoji: '🥐', label: 'Earned the bakery stop' },
			{ emoji: '🌲', label: 'Great trail' },
			{ emoji: '🔥', label: 'Solid effort' }
		],
		pingPresets: [
			{ key: 'heading_out', shortLabel: '👟 Lacing up', message: 'Lacing up now 👟' },
			{
				key: 'your_turn',
				shortLabel: '🏃 Your turn',
				message: 'Run done — passing the baton! 🏃'
			},
			{
				key: 'check_in',
				shortLabel: '👀 Run check?',
				message: 'Who is getting a run in this week? 👀'
			}
		],
		spotTypes: [
			{ value: 'road', label: 'Road / River' },
			{ value: 'trail', label: 'Trail' },
			{ value: 'park', label: 'Park Loop' },
			{ value: 'track', label: 'Track' }
		],
		crossingMilestones: [
			{
				id: 'park_warmup',
				title: 'Park Loop Warm-Up',
				subtitle: 'First 50 km together across your cities',
				targetMeters: 50_000
			},
			{
				id: 'hd_to_ffm',
				title: 'Heidelberg to Frankfurt',
				subtitle: 'Up the Bergstraße to the Main skyline',
				targetMeters: 90_000
			},
			{
				id: 'rhine_main_trail',
				title: 'Rhine–Main Trail',
				subtitle: 'Connecting Neckar, Rhine, and Main paths',
				targetMeters: 200_000
			},
			{
				id: 'ffm_to_eindhoven',
				title: 'Frankfurt to Eindhoven',
				subtitle: 'Crossing the border into Brabant',
				targetMeters: 330_000
			},
			{
				id: 'three_city_triangle',
				title: 'Three-City Triangle',
				subtitle: 'Heidelberg · Frankfurt · Eindhoven full loop',
				targetMeters: 720_000
			},
			{
				id: 'across_europe_run',
				title: 'Across Europe',
				subtitle: '1,500 km of shared footsteps',
				targetMeters: 1_500_000
			}
		]
	},

	cycling: {
		id: 'cycling',
		label: 'Cycling',
		shortLabel: 'Ride',
		noun: 'ride',
		nounPlural: 'rides',
		pastVerb: 'Rode',
		actionTitle: 'Log Ride',
		feedTitle: 'Ride Postcards',
		spotsTabLabel: 'Routes',
		spotbookTitle: 'Bike Routes',
		spotbookSubtitle: 'Saved loops, climbs, and gravel spins between your cities.',
		spotNoun: 'route',
		pingName: 'Wheel Ping',
		pingBackLabel: 'Ping back',
		pingPlaceholder: 'e.g. Rolling out toward Hardtwald at 09:00…',
		rhythmName: 'Weekly Cadence',
		offlineToast: 'Saved roadside — will sync when you’re back online.',
		offlineBanner: 'Roadside offline mode — new rides save locally',
		offlineSavedBadge: 'Saved roadside — will sync when online',
		offlineCta: 'Save Roadside (Offline)',
		emptyFeedCopy: 'Wheels are still. Log your first ride to get the peloton rolling.',
		notePlaceholder: 'How were the roads, wind, and café stop?',
		photoLabel: 'Attach ride or café photo',
		defaultDistanceMeters: 42_000,
		minDistanceMeters: 1000,
		maxDistanceMeters: 400_000,
		quickDistancePresetsMeters: [
			{ label: '25 km', meters: 25_000 },
			{ label: '40 km', meters: 40_000 },
			{ label: '60 km', meters: 60_000 },
			{ label: '100 km', meters: 100_000 }
		],
		stepperDeltasMeters: [
			{ label: '-5 km', delta: -5000 },
			{ label: '+5 km', delta: 5000 },
			{ label: '+10 km', delta: 10_000 },
			{ label: '+25 km', delta: 25_000 }
		],
		challengeDefaultTargetMeters: 120_000,
		challengeTitlePlaceholderCoop: 'e.g. Ride 120 km together this week',
		challengeTitlePlaceholderDuel: 'e.g. Most km this weekend',
		vibes: [
			{ key: 'tailwind', label: 'Tailwind' },
			{ key: 'golden_hour', label: 'Golden Hour' },
			{ key: 'climby', label: 'Climby' },
			{ key: 'coffee_spin', label: 'Coffee Spin' },
			{ key: 'fast', label: 'Fast' },
			{ key: 'headwind', label: 'Headwind' }
		],
		reactions: [
			{ emoji: '🚴', label: 'Great ride' },
			{ emoji: '⛰️', label: 'Climbing legs' },
			{ emoji: '☕', label: 'Earned the café stop' },
			{ emoji: '💨', label: 'Tailwind magic' },
			{ emoji: '☀️', label: 'Perfect riding weather' },
			{ emoji: '🔥', label: 'Fast spin' }
		],
		pingPresets: [
			{ key: 'heading_out', shortLabel: '🚴 Rolling out', message: 'Pumping tires & rolling out 🚴' },
			{
				key: 'your_turn',
				shortLabel: '☕ Café spin?',
				message: 'Coffee spin this weekend? ☕'
			},
			{
				key: 'check_in',
				shortLabel: '👀 Ride check?',
				message: 'Getting the bike out this week? 👀'
			}
		],
		spotTypes: [
			{ value: 'road_ride', label: 'Road Loop' },
			{ value: 'gravel', label: 'Gravel' },
			{ value: 'climb', label: 'Climb' },
			{ value: 'commute', label: 'Commute' }
		],
		crossingMilestones: [
			{
				id: 'sunday_spin',
				title: 'Sunday Spin',
				subtitle: 'First 100 km rolling together',
				targetMeters: 100_000
			},
			{
				id: 'kraichgau_loop',
				title: 'Kraichgau Hills Loop',
				subtitle: 'Rolling vineyards between Heidelberg & Karlsruhe',
				targetMeters: 250_000
			},
			{
				id: 'hd_ka_five',
				title: 'Heidelberg ↔ Karlsruhe × 5',
				subtitle: 'Five full trips along the Rhine plain',
				targetMeters: 550_000
			},
			{
				id: 'black_forest_tour',
				title: 'Black Forest Grand Tour',
				subtitle: 'South through the Schwarzwald climbs',
				targetMeters: 1_000_000
			},
			{
				id: 'rhine_source_sea',
				title: 'Rhine: Source to Sea',
				subtitle: '1,320 km from the Swiss Alps to the North Sea',
				targetMeters: 1_320_000
			},
			{
				id: 'tour_of_the_alps',
				title: 'Tour of the Alps',
				subtitle: '2,500 km of shared road and gravel',
				targetMeters: 2_500_000
			}
		]
	}
};

export function getSportConfig(sport: Sport): SportConfig {
	return SPORT_CONFIG[sport];
}

export function getSpotTypeLabel(sport: Sport, spotType: SpotType, lengthMeters: number | null): string {
	if (sport === 'swimming') {
		if (spotType === 'open_water') return 'Open Water';
		const prefix = spotType === 'outdoor_pool' ? 'Outdoor' : 'Indoor';
		return lengthMeters ? `${prefix} ${lengthMeters}m` : prefix;
	}
	const found = SPORT_CONFIG[sport].spotTypes.find((t) => t.value === spotType);
	return found?.label ?? spotType;
}
