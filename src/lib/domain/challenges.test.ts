import { describe, expect, it } from 'vitest';
import { computeChallengeProgress } from './challenges';
import type { Challenge } from './types';

const members = [
	{ id: 'richard', displayName: 'Richard', accentKey: 'pool' as const },
	{ id: 'paolo', displayName: 'Paolo', accentKey: 'sun' as const }
];

describe('computeChallengeProgress', () => {
	it('computes co-op distance challenge progress within date bounds', () => {
		const challenge: Challenge = {
			id: 'c1',
			createdBy: 'richard',
			title: 'Swim 10 km together',
			mode: 'coop',
			metric: 'distance_meters',
			targetValue: 10_000,
			startsAt: '2026-07-13T00:00:00Z',
			endsAt: '2026-07-20T00:00:00Z',
			createdAt: '2026-07-13T00:00:00Z'
		};
		const swims = [
			{ userId: 'richard', swamAt: '2026-07-10T10:00:00Z', distanceMeters: 5000 }, // before window
			{ userId: 'richard', swamAt: '2026-07-14T10:00:00Z', distanceMeters: 2000 },
			{ userId: 'paolo', swamAt: '2026-07-15T10:00:00Z', distanceMeters: 3000 }
		];

		const progress = computeChallengeProgress(
			challenge,
			swims,
			members,
			new Date('2026-07-16T00:00:00Z')
		);
		expect(progress.isActive).toBe(true);
		expect(progress.totalValue).toBe(5000);
		expect(progress.percentComplete).toBe(50);
		expect(progress.daysRemaining).toBe(4);
	});

	it('computes duel leader and margin', () => {
		const challenge: Challenge = {
			id: 'c2',
			createdBy: 'paolo',
			title: 'Weekend Duel',
			mode: 'duel',
			metric: 'distance_meters',
			targetValue: null,
			startsAt: '2026-07-10T00:00:00Z',
			endsAt: '2026-07-12T23:59:59Z',
			createdAt: '2026-07-10T00:00:00Z'
		};
		const swims = [
			{ userId: 'richard', swamAt: '2026-07-11T10:00:00Z', distanceMeters: 1600 },
			{ userId: 'paolo', swamAt: '2026-07-12T10:00:00Z', distanceMeters: 2000 }
		];

		const progress = computeChallengeProgress(
			challenge,
			swims,
			members,
			new Date('2026-07-15T00:00:00Z')
		);
		expect(progress.isCompleted).toBe(true);
		expect(progress.leader?.userId).toBe('paolo');
		expect(progress.leadMargin).toBe(400);
	});
});
