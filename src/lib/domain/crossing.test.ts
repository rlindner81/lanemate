import { describe, expect, it } from 'vitest';
import {
	computeCrossingProgress,
	DEFAULT_CROSSING_MILESTONES,
	getCrossingMilestones
} from './crossing';

const swimMembers = [
	{ id: 'richard', displayName: 'Richard', accentKey: 'a' as const },
	{ id: 'paolo', displayName: 'Paolo', accentKey: 'b' as const }
];

const runMembers = [
	{ id: 'richard', displayName: 'Richard', accentKey: 'a' as const },
	{ id: 'ben', displayName: 'Ben', accentKey: 'b' as const },
	{ id: 'hendrik', displayName: 'Hendrik', accentKey: 'c' as const }
];

describe('computeCrossingProgress', () => {
	it('starts on Warm-Up Lap when there are no swims', () => {
		const progress = computeCrossingProgress([], swimMembers);
		expect(progress.totalMeters).toBe(0);
		expect(progress.activeMilestone.id).toBe('warm_up_lap');
		expect(progress.percentComplete).toBe(0);
		expect(progress.remainingMeters).toBe(10_000);
		expect(progress.completedMilestones).toHaveLength(0);
		expect(progress.upcomingMilestones).toHaveLength(DEFAULT_CROSSING_MILESTONES.length - 1);
	});

	it('advances to Bodensee once Warm-Up Lap is exceeded and splits swimmer shares', () => {
		const sessions = [
			{ userId: 'richard', distanceMeters: 15_000 },
			{ userId: 'paolo', distanceMeters: 16_500 }
		];
		const progress = computeCrossingProgress(sessions, swimMembers);
		expect(progress.totalMeters).toBe(31_500);
		expect(progress.activeMilestone.id).toBe('bodensee');
		expect(progress.completedMilestones.map((m) => m.id)).toEqual(['warm_up_lap']);
		expect(progress.percentComplete).toBe(50);
		expect(progress.remainingMeters).toBe(31_500);
		expect(progress.contributions[0].meters).toBe(15_000);
		expect(progress.contributions[1].meters).toBe(16_500);
		expect(
			progress.contributions[0].percentOfTarget + progress.contributions[1].percentOfTarget
		).toBeCloseTo(50, 1);
	});

	it('supports 3-member running circles on the running milestone ladder', () => {
		const runMilestones = getCrossingMilestones('running');
		const sessions = [
			{ userId: 'richard', distanceMeters: 40_000 },
			{ userId: 'ben', distanceMeters: 35_000 },
			{ userId: 'hendrik', distanceMeters: 25_000 }
		];
		const progress = computeCrossingProgress(sessions, runMembers, runMilestones);
		expect(progress.totalMeters).toBe(100_000);
		expect(progress.activeMilestone.id).toBe('rhine_main_trail');
		expect(progress.percentComplete).toBe(50);
		expect(progress.contributions).toHaveLength(3);
		expect(progress.contributions.map((c) => c.meters)).toEqual([40_000, 35_000, 25_000]);
	});

	it('caps at 100% when all cycling milestones are completed', () => {
		const rideMilestones = getCrossingMilestones('cycling');
		const sessions = [
			{ userId: 'richard', distanceMeters: 1_500_000 },
			{ userId: 'paolo', distanceMeters: 1_500_000 }
		];
		const progress = computeCrossingProgress(sessions, swimMembers, rideMilestones);
		expect(progress.allCompleted).toBe(true);
		expect(progress.activeMilestone.id).toBe('tour_of_the_alps');
		expect(progress.percentComplete).toBe(100);
		expect(progress.remainingMeters).toBe(0);
	});
});
