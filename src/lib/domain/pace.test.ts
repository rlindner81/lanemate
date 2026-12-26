import { describe, expect, it } from 'vitest';
import {
	computePacePer100mSeconds,
	formatDistanceKm,
	formatDistanceMeters,
	formatLocalClock,
	formatPacePer100m,
	formatRelativeTime,
	lanesToMeters,
	metersToLanes
} from './pace';

describe('pace & formatting helpers', () => {
	it('computes and formats pace per 100m', () => {
		expect(computePacePer100mSeconds(1500, 30)).toBe(120);
		expect(formatPacePer100m(1500, 30)).toBe('2:00 /100m');
		expect(formatPacePer100m(1500, 34)).toBe('2:16 /100m');
		expect(formatPacePer100m(1500, null)).toBeNull();
	});

	it('converts lanes and meters cleanly', () => {
		expect(lanesToMeters(30, 50)).toBe(1500);
		expect(metersToLanes(1500, 50)).toBe(30);
		expect(formatDistanceMeters(1500)).toBe('1,500 m');
		expect(formatDistanceKm(48250, 1)).toBe('48.3 km');
	});

	it('formats local clocks with +1h offset between Germany and Cyprus', () => {
		const date = new Date('2026-07-15T16:15:00Z');
		expect(formatLocalClock(date, 'Europe/Berlin')).toBe('18:15');
		expect(formatLocalClock(date, 'Asia/Nicosia')).toBe('19:15');
	});

	it('formats relative time concisely', () => {
		const now = new Date('2026-07-15T12:00:00Z');
		expect(formatRelativeTime('2026-07-15T11:59:30Z', now)).toBe('Just now');
		expect(formatRelativeTime('2026-07-15T11:46:00Z', now)).toBe('14m ago');
		expect(formatRelativeTime('2026-07-15T09:00:00Z', now)).toBe('3h ago');
		expect(formatRelativeTime('2026-07-14T10:00:00Z', now)).toBe('Yesterday');
	});
});
