import { describe, expect, it } from 'vitest';
import { computeWeeklyRhythm, getLocalIsoWeekStart, shiftIsoWeekStart } from './wave';

const swimMembers = [
	{
		id: 'richard',
		displayName: 'Richard',
		accentKey: 'a' as const,
		timezone: 'Europe/Berlin',
		weeklyTargetSessions: 1
	},
	{
		id: 'paolo',
		displayName: 'Paolo',
		accentKey: 'b' as const,
		timezone: 'Asia/Nicosia',
		weeklyTargetSessions: 1
	}
];

const runTrio = [
	{
		id: 'richard',
		displayName: 'Richard',
		accentKey: 'a' as const,
		timezone: 'Europe/Berlin',
		weeklyTargetSessions: 1
	},
	{
		id: 'ben',
		displayName: 'Ben',
		accentKey: 'b' as const,
		timezone: 'Europe/Berlin',
		weeklyTargetSessions: 1
	},
	{
		id: 'hendrik',
		displayName: 'Hendrik',
		accentKey: 'c' as const,
		timezone: 'Europe/Amsterdam',
		weeklyTargetSessions: 1
	}
];

describe('weekly rhythm timezone & DST handling', () => {
	it('buckets late Sunday UTC session into Monday in Asia/Nicosia vs Sunday in Europe/Berlin', () => {
		const instant = '2026-07-12T21:30:00Z';
		expect(getLocalIsoWeekStart(instant, 'Europe/Berlin')).toBe('2026-07-06');
		expect(getLocalIsoWeekStart(instant, 'Europe/Amsterdam')).toBe('2026-07-06');
		expect(getLocalIsoWeekStart(instant, 'Asia/Nicosia')).toBe('2026-07-13');
	});

	it('handles spring-forward DST transition cleanly across Berlin, Amsterdam, and Nicosia', () => {
		const afterDst = '2026-03-29T22:30:00Z';
		expect(getLocalIsoWeekStart(afterDst, 'Europe/Berlin')).toBe('2026-03-30');
		expect(getLocalIsoWeekStart(afterDst, 'Europe/Amsterdam')).toBe('2026-03-30');
		expect(getLocalIsoWeekStart(afterDst, 'Asia/Nicosia')).toBe('2026-03-30');
	});

	it('computes consecutive Rhythm streak and honors travel pauses', () => {
		const now = new Date('2026-07-15T12:00:00Z');
		const sessions = [
			{ userId: 'richard', occurredAt: '2026-07-01T08:00:00Z' },
			{ userId: 'paolo', occurredAt: '2026-07-02T07:00:00Z' },
			{ userId: 'richard', occurredAt: '2026-07-08T17:00:00Z' },
			{ userId: 'paolo', occurredAt: '2026-07-14T06:30:00Z' }
		];
		const pauses = [{ userId: 'paolo', weekStart: '2026-07-06', reason: 'Visiting Rome' }];

		const rhythm = computeWeeklyRhythm(sessions, pauses, swimMembers, now);
		expect(rhythm.currentWeekStart).toBe('2026-07-13');
		expect(rhythm.currentWeek.allSatisfied).toBe(false);
		expect(rhythm.streakWeeks).toBe(2);

		const updated = computeWeeklyRhythm(
			[...sessions, { userId: 'richard', occurredAt: '2026-07-15T10:00:00Z' }],
			pauses,
			swimMembers,
			now
		);
		expect(updated.currentWeek.allSatisfied).toBe(true);
		expect(updated.streakWeeks).toBe(3);
	});

	it('requires all 3 members in a trio to satisfy or pause a week', () => {
		const now = new Date('2026-07-15T12:00:00Z');
		const sessions = [
			{ userId: 'richard', occurredAt: '2026-07-08T08:00:00Z' },
			{ userId: 'ben', occurredAt: '2026-07-09T07:00:00Z' }
			// Hendrik paused
		];
		const pauses = [{ userId: 'hendrik', weekStart: '2026-07-06', reason: 'Work trip' }];

		const rhythm = computeWeeklyRhythm(sessions, pauses, runTrio, now);
		expect(rhythm.streakWeeks).toBe(1);
	});

	it('shifts ISO week starts across year boundaries', () => {
		expect(shiftIsoWeekStart('2026-01-05', -1)).toBe('2025-12-29');
	});
});
