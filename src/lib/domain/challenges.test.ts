import { describe, expect, it } from 'vitest';
import { computeChallengeProgress } from './challenges';
import type { Challenge } from './types';

const members = [
	{ id: 'richard', displayName: 'Richard', accentKey: 'a' as const },
	{ id: 'ben', displayName: 'Ben', accentKey: 'b' as const },
	{ id: 'hendrik', displayName: 'Hendrik', accentKey: 'c' as const }
];

describe('computeChallengeProgress', () => {
	it('computes co-op distance progress across 3 members', () => {
		const challenge: Challenge = {
			id: 'c1',
			circleId: 'circle-run',
			createdBy: 'richard',
			title: 'Run 45 km together',
			mode: 'coop',
			metric: 'distance_meters',
			targetValue: 45_000,
			startsAt: '2026-07-10T00:00:00Z',
			endsAt: '2026-07-17T00:00:00Z',
			createdAt: '2026-07-10T00:00:00Z'
		};

		const sessions = [
			{ userId: 'richard', occurredAt: '2026-07-11T08:00:00Z', distanceMeters: 10_000 },
			{ userId: 'ben', occurredAt: '2026-07-12T08:00:00Z', distanceMeters: 12_500 },
			{ userId: 'hendrik', occurredAt: '2026-07-13T08:00:00Z', distanceMeters: 9_000 },
			// Outside window
			{ userId: 'richard', occurredAt: '2026-07-01T08:00:00Z', distanceMeters: 20_000 }
		];

		const progress = computeChallengeProgress(
			challenge,
			sessions,
			members,
			new Date('2026-07-14T12:00:00Z')
		);

		expect(progress.isActive).toBe(true);
		expect(progress.isCompleted).toBe(false);
		expect(progress.totalValue).toBe(31_500);
		expect(progress.percentComplete).toBe(70);
		expect(progress.leader?.userId).toBe('ben');
		expect(progress.leadMargin).toBe(2500);
	});

	it('computes completed duel winner by session count', () => {
		const challenge: Challenge = {
			id: 'c2',
			circleId: 'circle-run',
			createdBy: 'ben',
			title: 'Most runs this week',
			mode: 'duel',
			metric: 'session_count',
			targetValue: null,
			startsAt: '2026-07-01T00:00:00Z',
			endsAt: '2026-07-07T23:59:59Z',
			createdAt: '2026-07-01T00:00:00Z'
		};

		const sessions = [
			{ userId: 'richard', occurredAt: '2026-07-02T08:00:00Z', distanceMeters: 8000 },
			{ userId: 'hendrik', occurredAt: '2026-07-03T08:00:00Z', distanceMeters: 7000 },
			{ userId: 'hendrik', occurredAt: '2026-07-05T08:00:00Z', distanceMeters: 9000 }
		];

		const progress = computeChallengeProgress(
			challenge,
			sessions,
			members,
			new Date('2026-07-10T12:00:00Z')
		);

		expect(progress.isCompleted).toBe(true);
		expect(progress.leader?.userId).toBe('hendrik');
		expect(progress.leadMargin).toBe(1);
	});
});
