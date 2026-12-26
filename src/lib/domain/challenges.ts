import type { Challenge, Swimmer, Swim } from './types';

export interface ChallengeParticipantProgress {
	userId: string;
	displayName: string;
	accentKey: Swimmer['accentKey'];
	value: number; // meters or swim count
}

export interface ChallengeProgress {
	challenge: Challenge;
	isActive: boolean;
	isCompleted: boolean;
	daysRemaining: number;
	totalValue: number;
	percentComplete: number; // for coop; 100 if reached
	participants: ChallengeParticipantProgress[];
	leader: ChallengeParticipantProgress | null;
	leadMargin: number;
}

export function computeChallengeProgress(
	challenge: Challenge,
	swims: ReadonlyArray<Pick<Swim, 'userId' | 'swamAt' | 'distanceMeters'>>,
	members: ReadonlyArray<Pick<Swimmer, 'id' | 'displayName' | 'accentKey'>>,
	now: Date = new Date()
): ChallengeProgress {
	const startMs = new Date(challenge.startsAt).getTime();
	const endMs = new Date(challenge.endsAt).getTime();
	const nowMs = now.getTime();

	const isCompleted = nowMs >= endMs;
	const isActive = nowMs >= startMs && nowMs < endMs;
	const daysRemaining = isCompleted
		? 0
		: Math.max(1, Math.ceil((endMs - nowMs) / (24 * 60 * 60 * 1000)));

	const totals = new Map<string, number>();
	for (const member of members) {
		totals.set(member.id, 0);
	}

	for (const swim of swims) {
		const swimMs = new Date(swim.swamAt).getTime();
		if (swimMs < startMs || swimMs > endMs) continue;
		const delta = challenge.metric === 'distance_meters' ? swim.distanceMeters : 1;
		totals.set(swim.userId, (totals.get(swim.userId) ?? 0) + delta);
	}

	const participants: ChallengeParticipantProgress[] = members.map((m) => ({
		userId: m.id,
		displayName: m.displayName,
		accentKey: m.accentKey,
		value: totals.get(m.id) ?? 0
	}));

	const totalValue = participants.reduce((acc, p) => acc + p.value, 0);

	const percentComplete =
		challenge.mode === 'coop' && challenge.targetValue && challenge.targetValue > 0
			? Math.min(100, Math.round((totalValue / challenge.targetValue) * 1000) / 10)
			: 0;

	const sorted = [...participants].sort((a, b) => b.value - a.value);
	const leader =
		sorted.length >= 2 && sorted[0].value > sorted[1].value
			? sorted[0]
			: sorted.length === 1 && sorted[0].value > 0
				? sorted[0]
				: null;
	const leadMargin = sorted.length >= 2 ? sorted[0].value - sorted[1].value : 0;

	return {
		challenge,
		isActive,
		isCompleted,
		daysRemaining,
		totalValue,
		percentComplete,
		participants,
		leader,
		leadMargin
	};
}
