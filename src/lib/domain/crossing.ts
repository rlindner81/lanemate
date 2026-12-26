import type { Swimmer, Swim } from './types';

export interface CrossingMilestone {
	id: string;
	title: string;
	subtitle: string;
	targetMeters: number;
}

export const DEFAULT_CROSSING_MILESTONES: ReadonlyArray<CrossingMilestone> = [
	{
		id: 'warm_up_lap',
		title: 'Warm-Up Lap',
		subtitle: 'Getting the lane moving together',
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
];

export interface SwimmerContribution {
	userId: string;
	displayName: string;
	accentKey: Swimmer['accentKey'];
	meters: number;
	percentOfTarget: number;
	shareOfTotal: number;
}

export interface CrossingProgress {
	totalMeters: number;
	activeMilestone: CrossingMilestone;
	activeIndex: number;
	completedMilestones: CrossingMilestone[];
	upcomingMilestones: CrossingMilestone[];
	allCompleted: boolean;
	percentComplete: number;
	remainingMeters: number;
	contributions: SwimmerContribution[];
}

export function computeCrossingProgress(
	swims: ReadonlyArray<Pick<Swim, 'userId' | 'distanceMeters'>>,
	members: ReadonlyArray<Pick<Swimmer, 'id' | 'displayName' | 'accentKey'>>,
	milestones: ReadonlyArray<CrossingMilestone> = DEFAULT_CROSSING_MILESTONES
): CrossingProgress {
	if (milestones.length === 0) {
		throw new Error('Crossing milestones cannot be empty');
	}

	const metersByUser = new Map<string, number>();
	for (const member of members) {
		metersByUser.set(member.id, 0);
	}

	let totalMeters = 0;
	for (const swim of swims) {
		const m = Math.max(0, swim.distanceMeters);
		totalMeters += m;
		metersByUser.set(swim.userId, (metersByUser.get(swim.userId) ?? 0) + m);
	}

	let activeIndex = milestones.findIndex((m) => totalMeters < m.targetMeters);
	const allCompleted = activeIndex === -1;
	if (allCompleted) {
		activeIndex = milestones.length - 1;
	}

	const activeMilestone = milestones[activeIndex];
	const completedMilestones = allCompleted
		? [...milestones]
		: milestones.slice(0, activeIndex);
	const upcomingMilestones = allCompleted ? [] : milestones.slice(activeIndex + 1);

	const rawPercent = (totalMeters / activeMilestone.targetMeters) * 100;
	const percentComplete = Math.min(100, Math.round(rawPercent * 10) / 10);
	const remainingMeters = Math.max(0, activeMilestone.targetMeters - totalMeters);

	// Proportional segments inside the progress bar capped cleanly at 100% total width
	const scaleFactor =
		totalMeters > activeMilestone.targetMeters
			? activeMilestone.targetMeters / totalMeters
			: 1;

	const contributions: SwimmerContribution[] = members.map((member) => {
		const meters = metersByUser.get(member.id) ?? 0;
		const percentOfTarget =
			activeMilestone.targetMeters > 0
				? Math.round(((meters * scaleFactor) / activeMilestone.targetMeters) * 1000) / 10
				: 0;
		const shareOfTotal =
			totalMeters > 0 ? Math.round((meters / totalMeters) * 1000) / 10 : 0;

		return {
			userId: member.id,
			displayName: member.displayName,
			accentKey: member.accentKey,
			meters,
			percentOfTarget,
			shareOfTotal
		};
	});

	return {
		totalMeters,
		activeMilestone,
		activeIndex,
		completedMilestones,
		upcomingMilestones,
		allCompleted,
		percentComplete,
		remainingMeters,
		contributions
	};
}
