export interface WeatherInfo {
	label: string;
	iconName: 'Sun' | 'CloudSun' | 'Cloud' | 'CloudRain' | 'CloudSnow' | 'CloudLightning' | 'Wind';
	emoji: string;
}

/**
 * Maps Open-Meteo WMO weather interpretation codes to human-readable labels,
 * Lucide icon names, and crisp weather emojis.
 */
export function getWeatherInfo(code: number | null): WeatherInfo {
	if (code === null || code === undefined) {
		return { label: 'Poolside', iconName: 'Sun', emoji: '☀️' };
	}
	if (code === 0) {
		return { label: 'Clear sky', iconName: 'Sun', emoji: '☀️' };
	}
	if (code === 1 || code === 2) {
		return { label: 'Partly sunny', iconName: 'CloudSun', emoji: '⛅' };
	}
	if (code === 3 || code === 45 || code === 48) {
		return { label: 'Overcast', iconName: 'Cloud', emoji: '☁️' };
	}
	if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
		return { label: 'Rain', iconName: 'CloudRain', emoji: '🌧️' };
	}
	if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
		return { label: 'Snow', iconName: 'CloudSnow', emoji: '❄️' };
	}
	if (code >= 95) {
		return { label: 'Storm', iconName: 'CloudLightning', emoji: '⛈️' };
	}
	return { label: 'Breezy', iconName: 'Wind', emoji: '🌤️' };
}

/**
 * Returns true if `date` falls inside the recipient's [quietHoursStart, quietHoursEnd)
 * window in their local IANA timezone.
 * Supports overnight ranges (e.g., 22 -> 7) and same-day ranges (e.g., 13 -> 15).
 */
export function isWithinQuietHours(
	date: Date,
	timezone: string,
	quietHoursStart: number | null,
	quietHoursEnd: number | null
): boolean {
	if (quietHoursStart === null || quietHoursEnd === null) {
		return false;
	}
	if (quietHoursStart === quietHoursEnd) {
		return false;
	}

	const hourStr = new Intl.DateTimeFormat('en-GB', {
		timeZone: timezone,
		hour: '2-digit',
		hour12: false
	}).format(date);
	const localHour = Number(hourStr) % 24;

	if (quietHoursStart < quietHoursEnd) {
		return localHour >= quietHoursStart && localHour < quietHoursEnd;
	}
	// Overnight wrap-around, e.g., 22:00 to 07:00
	return localHour >= quietHoursStart || localHour < quietHoursEnd;
}
