import { describe, expect, it } from 'vitest';
import { computeCrossingProgress, DEFAULT_CROSSING_MILESTONES } from './crossing';

const members = [
	{ id: 'richard', displayName: 'Richard', accentKey: 'pool' as const },
	{ id: 'paolo', displayName: 'Paolo', accentKey: 'sun' as const }
];

describe('computeCrossingProgress', () => {
	it('starts on Warm-Up Lap when there are no swims', () => {
		const progress = computeCrossingProgress([], members);
		expect(progress.totalMeters).toBe(0);
		expect(progress.activeMilestone.id).toBe('warm_up_lap');
		expect(progress.percentComplete).toBe(0);
		expect(progress.remainingMeters).toBe(10_000);
		expect(progress.completedMilestones).toHaveLength(0);
		expect(progress.upcomingMilestones).toHaveLength(DEFAULT_CROSSING_MILESTONES.length - 1);
	});

	it('advances to Bodensee once Warm-Up Lap is exceeded and splits swimmer shares', () => {
		const swims = [
			{ userId: 'richard', distanceMeters: 15_000 },
			{ userId: 'paolo', distanceMeters: 16_500 }
		];
		const progress = computeCrossingProgress(swims, members);
		expect(progress.totalMeters).toBe(31_500);
		expect(progress.activeMilestone.id).toBe('bodensee');
		expect(progress.completedMilestones.map((m) => m.id)).toEqual(['warm_up_lap']);
		expect(progress.percentComplete).toBe(50);
		expect(progress.remainingMeters).toBe(31_500);
		expect(progress.contributions[0].meters).toBe(15_000);
		expect(progress.contributions[1].meters).toBe(16_500);
		expect(progress.contributions[0].percentOfTarget + progress.contributions[1].percentOfTarget).toBeCloseTo(50, 1);
	});

	it('caps at 100% when all milestones are completed', () => {
		const swims = [
			{ userId: 'richard', distanceMeters: 1_500_000 },
			{ userId: 'paolo', distanceMeters: 1_500_000 }
		];
		const progress = computeCrossingProgress(swims, members);
		expect(progress.allCompleted).toBe(true);
		expect(progress.activeMilestone.id).toBe('germany_to_cyprus');
		expect(progress.percentComplete).toBe(100);
		expect(progress.remainingMeters).toBe(0);
		expect(progress.contributions[0].percentOfTarget).toBe(50);
		expect(progress.contributions[1].percentOfTarget).toBe(50);
	});
});
