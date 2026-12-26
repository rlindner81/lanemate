import { describe, expect, it } from 'vitest';
import { getWeatherInfo, isWithinQuietHours } from './weather';

describe('weather & quiet hours', () => {
	it('maps WMO codes to weather metadata', () => {
		expect(getWeatherInfo(0).label).toBe('Clear sky');
		expect(getWeatherInfo(2).iconName).toBe('CloudSun');
		expect(getWeatherInfo(61).iconName).toBe('CloudRain');
		expect(getWeatherInfo(95).iconName).toBe('CloudLightning');
	});

	it('respects overnight quiet hours across Europe/Berlin and Asia/Nicosia', () => {
		// 04:30 UTC in summer:
		// Europe/Berlin (UTC+2) = 06:30 -> inside 22:00..07:00 quiet hours
		// Asia/Nicosia (UTC+3)  = 07:30 -> outside 22:00..07:00 quiet hours
		const earlyMorningUtc = new Date('2026-07-15T04:30:00Z');
		expect(isWithinQuietHours(earlyMorningUtc, 'Europe/Berlin', 22, 7)).toBe(true);
		expect(isWithinQuietHours(earlyMorningUtc, 'Asia/Nicosia', 22, 7)).toBe(false);
	});

	it('handles disabled quiet hours and daytime windows', () => {
		const noonUtc = new Date('2026-07-15T12:00:00Z'); // 14:00 Berlin
		expect(isWithinQuietHours(noonUtc, 'Europe/Berlin', null, null)).toBe(false);
		expect(isWithinQuietHours(noonUtc, 'Europe/Berlin', 13, 15)).toBe(true);
		expect(isWithinQuietHours(noonUtc, 'Europe/Berlin', 15, 17)).toBe(false);
	});
});
