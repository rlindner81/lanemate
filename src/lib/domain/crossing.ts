import { SPORT_CONFIG, type CrossingMilestone } from './sports';
import type { Member, Session, Sport } from './types';

export type { CrossingMilestone };

export const DEFAULT_CROSSING_MILESTONES: ReadonlyArray<CrossingMilestone> =
	SPORT_CONFIG.swimming.crossingMilestones;

export function getCrossingMilestones(sport: Sport): ReadonlyArray<CrossingMilestone> {
	return SPORT_CONFIG[sport].crossingMilestones;
}

export interface MemberContribution {
	userId: string;
	displayName: string;
	accentKey: Member['accentKey'];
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
	contributions: MemberContribution[];
}

export function computeCrossingProgress(
	sessions: ReadonlyArray<Pick<Session, 'userId' | 'distanceMeters'>>,
	members: ReadonlyArray<Pick<Member, 'id' | 'displayName' | 'accentKey'>>,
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
	for (const session of sessions) {
		const m = Math.max(0, session.distanceMeters);
		totalMeters += m;
		metersByUser.set(session.userId, (metersByUser.get(session.userId) ?? 0) + m);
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

	const contributions: MemberContribution[] = members.map((member) => {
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
