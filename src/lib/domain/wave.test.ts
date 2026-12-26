import { describe, expect, it } from 'vitest';
import { computeWeeklyWave, getLocalIsoWeekStart, shiftIsoWeekStart } from './wave';

const members = [
	{
		id: 'richard',
		displayName: 'Richard',
		accentKey: 'pool' as const,
		timezone: 'Europe/Berlin',
		weeklyTargetSwims: 1
	},
	{
		id: 'paolo',
		displayName: 'Paolo',
		accentKey: 'sun' as const,
		timezone: 'Asia/Nicosia',
		weeklyTargetSwims: 1
	}
];

describe('wave timezone & DST handling', () => {
	it('buckets late Sunday UTC swim into Monday in Asia/Nicosia vs Sunday in Europe/Berlin', () => {
		// 2026-07-12 is a Sunday.
		// 21:30 UTC = 23:30 CEST (Europe/Berlin -> still Sunday, week of 2026-07-06)
		// 21:30 UTC = 00:30 EEST (Asia/Nicosia -> already Monday, week of 2026-07-13)
		const instant = '2026-07-12T21:30:00Z';
		expect(getLocalIsoWeekStart(instant, 'Europe/Berlin')).toBe('2026-07-06');
		expect(getLocalIsoWeekStart(instant, 'Asia/Nicosia')).toBe('2026-07-13');
	});

	it('handles spring-forward DST transition cleanly across Berlin and Nicosia', () => {
		// 2026-03-29 is DST spring-forward Sunday in both Europe/Berlin and Asia/Nicosia
		// 22:30 UTC = 00:30 CEST Monday in Berlin, 01:30 EEST Monday in Nicosia
		const afterDst = '2026-03-29T22:30:00Z';
		expect(getLocalIsoWeekStart(afterDst, 'Europe/Berlin')).toBe('2026-03-30');
		expect(getLocalIsoWeekStart(afterDst, 'Asia/Nicosia')).toBe('2026-03-30');
	});

	it('computes consecutive Wave streak and honors travel pauses', () => {
		// Reference "now": Wednesday 2026-07-15T12:00:00Z (week of 2026-07-13)
		const now = new Date('2026-07-15T12:00:00Z');
		const swims = [
			// Week -2 (2026-06-29): both swam
			{ userId: 'richard', swamAt: '2026-07-01T08:00:00Z' },
			{ userId: 'paolo', swamAt: '2026-07-02T07:00:00Z' },
			// Week -1 (2026-07-06): only Richard swam, Paolo paused for travel
			{ userId: 'richard', swamAt: '2026-07-08T17:00:00Z' },
			// Current week (2026-07-13): only Paolo swam so far
			{ userId: 'paolo', swamAt: '2026-07-14T06:30:00Z' }
		];
		const pauses = [
			{ userId: 'paolo', weekStart: '2026-07-06', reason: 'Visiting Rome' }
		];

		const wave = computeWeeklyWave(swims, pauses, members, now);
		// Current week is still in progress (doesn't break prior 2-week streak)
		expect(wave.currentWeekStart).toBe('2026-07-13');
		expect(wave.currentWeek.allSatisfied).toBe(false);
		expect(wave.streakWeeks).toBe(2);

		// Once Richard swims this week, streak increments to 3
		const updated = computeWeeklyWave(
			[...swims, { userId: 'richard', swamAt: '2026-07-15T10:00:00Z' }],
			pauses,
			members,
			now
		);
		expect(updated.currentWeek.allSatisfied).toBe(true);
		expect(updated.streakWeeks).toBe(3);
	});

	it('shifts ISO week starts across year boundaries', () => {
		expect(shiftIsoWeekStart('2026-01-05', -1)).toBe('2025-12-29');
	});
});
