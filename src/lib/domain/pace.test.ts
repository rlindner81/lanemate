import { describe, expect, it } from 'vitest';
import {
	computePacePer100mSeconds,
	computePacePerKmSeconds,
	computeSpeedKmh,
	formatDistanceForSport,
	formatDistanceKm,
	formatDistanceMeters,
	formatLocalClock,
	formatPacePer100m,
	formatPacePerKm,
	formatPerformanceMetric,
	formatRelativeTime,
	formatSpeedKmh,
	formatTimezoneOffsetDelta,
	lanesToMeters,
	metersToLanes
} from './pace';

describe('sport-native pace, speed & formatting helpers', () => {
	it('computes and formats swim pace per 100m', () => {
		expect(computePacePer100mSeconds(1500, 30)).toBe(120);
		expect(formatPacePer100m(1500, 30)).toBe('2:00 /100m');
		expect(formatPacePer100m(1500, 34)).toBe('2:16 /100m');
		expect(formatPacePer100m(1500, null)).toBeNull();
	});

	it('computes and formats running pace per km', () => {
		expect(computePacePerKmSeconds(10_000, 50)).toBe(300);
		expect(formatPacePerKm(10_000, 50)).toBe('5:00 /km');
		expect(formatPerformanceMetric('running', 10_000, 51)).toBe('5:06 /km');
	});

	it('computes and formats cycling average speed in km/h', () => {
		expect(computeSpeedKmh(45_000, 90)).toBe(30);
		expect(formatSpeedKmh(48_500, 110)).toBe('26.5 km/h');
		expect(formatPerformanceMetric('cycling', 48_500, 110)).toBe('26.5 km/h');
	});

	it('formats distance natively per sport', () => {
		expect(formatDistanceForSport(1500, 'swimming')).toBe('1,500 m');
		expect(formatDistanceForSport(10_000, 'running')).toBe('10 km');
		expect(formatDistanceForSport(10_200, 'running')).toBe('10.2 km');
		expect(formatDistanceForSport(48_500, 'cycling')).toBe('48.5 km');
	});

	it('converts lanes and meters cleanly', () => {
		expect(lanesToMeters(30, 50)).toBe(1500);
		expect(metersToLanes(1500, 50)).toBe(30);
		expect(formatDistanceMeters(1500)).toBe('1,500 m');
		expect(formatDistanceKm(48250, 1)).toBe('48.3 km');
	});

	it('formats local clocks and timezone offset delta', () => {
		const date = new Date('2026-07-15T16:15:00Z');
		expect(formatLocalClock(date, 'Europe/Berlin')).toBe('18:15');
		expect(formatLocalClock(date, 'Asia/Nicosia')).toBe('19:15');
		expect(formatTimezoneOffsetDelta(date, 'Europe/Berlin', 'Asia/Nicosia')).toBe('+1h');
		expect(formatTimezoneOffsetDelta(date, 'Europe/Berlin', 'Europe/Amsterdam')).toBeNull();
	});

	it('formats relative time concisely', () => {
		const now = new Date('2026-07-15T12:00:00Z');
		expect(formatRelativeTime('2026-07-15T11:59:30Z', now)).toBe('Just now');
		expect(formatRelativeTime('2026-07-15T11:46:00Z', now)).toBe('14m ago');
		expect(formatRelativeTime('2026-07-15T09:00:00Z', now)).toBe('3h ago');
		expect(formatRelativeTime('2026-07-14T10:00:00Z', now)).toBe('Yesterday');
	});
});
