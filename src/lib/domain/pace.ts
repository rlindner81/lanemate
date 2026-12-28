import type { Sport } from './types';

export function computePacePer100mSeconds(
	distanceMeters: number,
	durationMinutes: number | null
): number | null {
	if (!durationMinutes || durationMinutes <= 0 || distanceMeters <= 0) {
		return null;
	}
	const totalSeconds = durationMinutes * 60;
	return Math.round((totalSeconds / distanceMeters) * 100);
}

export function formatPacePer100m(
	distanceMeters: number,
	durationMinutes: number | null
): string | null {
	const secondsPer100m = computePacePer100mSeconds(distanceMeters, durationMinutes);
	if (secondsPer100m === null) return null;
	const mins = Math.floor(secondsPer100m / 60);
	const secs = String(secondsPer100m % 60).padStart(2, '0');
	return `${mins}:${secs} /100m`;
}

export function computePacePerKmSeconds(
	distanceMeters: number,
	durationMinutes: number | null
): number | null {
	if (!durationMinutes || durationMinutes <= 0 || distanceMeters <= 0) {
		return null;
	}
	const totalSeconds = durationMinutes * 60;
	return Math.round((totalSeconds / distanceMeters) * 1000);
}

export function formatPacePerKm(
	distanceMeters: number,
	durationMinutes: number | null
): string | null {
	const secondsPerKm = computePacePerKmSeconds(distanceMeters, durationMinutes);
	if (secondsPerKm === null) return null;
	const mins = Math.floor(secondsPerKm / 60);
	const secs = String(secondsPerKm % 60).padStart(2, '0');
	return `${mins}:${secs} /km`;
}

export function computeSpeedKmh(
	distanceMeters: number,
	durationMinutes: number | null
): number | null {
	if (!durationMinutes || durationMinutes <= 0 || distanceMeters <= 0) {
		return null;
	}
	const km = distanceMeters / 1000;
	const hours = durationMinutes / 60;
	return Math.round((km / hours) * 10) / 10;
}

export function formatSpeedKmh(
	distanceMeters: number,
	durationMinutes: number | null
): string | null {
	const kmh = computeSpeedKmh(distanceMeters, durationMinutes);
	if (kmh === null) return null;
	return `${kmh.toFixed(1)} km/h`;
}

export function formatPerformanceMetric(
	sport: Sport,
	distanceMeters: number,
	durationMinutes: number | null
): string | null {
	if (sport === 'swimming') return formatPacePer100m(distanceMeters, durationMinutes);
	if (sport === 'running') return formatPacePerKm(distanceMeters, durationMinutes);
	return formatSpeedKmh(distanceMeters, durationMinutes);
}

export function formatDistanceMeters(meters: number): string {
	return `${Math.round(meters).toLocaleString('en-US')} m`;
}

export function formatDistanceKm(meters: number, decimals = 1): string {
	const km = meters / 1000;
	return `${km.toFixed(decimals)} km`;
}

export function formatDistanceForSport(meters: number, sport: Sport): string {
	if (sport === 'swimming') {
		return formatDistanceMeters(meters);
	}
	const km = meters / 1000;
	const decimals = Number.isInteger(km) ? 0 : 1;
	return `${km.toFixed(decimals)} km`;
}

export function lanesToMeters(lanes: number, poolLengthMeters: number): number {
	return Math.max(0, Math.round(lanes) * poolLengthMeters);
}

export function metersToLanes(meters: number, poolLengthMeters: number): number {
	if (poolLengthMeters <= 0) return 0;
	return Math.round(meters / poolLengthMeters);
}

export function formatLocalClock(date: Date, timezone: string): string {
	return new Intl.DateTimeFormat('en-GB', {
		timeZone: timezone,
		hour: '2-digit',
		minute: '2-digit',
		hour12: false
	}).format(date);
}

export function formatTimezoneOffsetDelta(
	date: Date,
	tzA: string,
	tzB: string
): string | null {
	const getMinutes = (tz: string) => {
		const parts = new Intl.DateTimeFormat('en-GB', {
			timeZone: tz,
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit',
			hour12: false
		}).formatToParts(date);
		const day = Number(parts.find((p) => p.type === 'day')?.value ?? 0);
		const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
		const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
		return day * 1440 + hour * 60 + minute;
	};

	const diffHours = Math.round((getMinutes(tzB) - getMinutes(tzA)) / 60);
	if (diffHours === 0) return null;
	return diffHours > 0 ? `+${diffHours}h` : `${diffHours}h`;
}

export function formatRelativeTime(isoDate: string, now: Date = new Date()): string {
	const target = new Date(isoDate);
	const diffMs = now.getTime() - target.getTime();
	const diffMin = Math.floor(diffMs / 60_000);

	if (diffMin < 1) return 'Just now';
	if (diffMin < 60) return `${diffMin}m ago`;

	const diffHours = Math.floor(diffMin / 60);
	if (diffHours < 24) return `${diffHours}h ago`;

	const diffDays = Math.floor(diffHours / 24);
	if (diffDays === 1) return 'Yesterday';
	if (diffDays < 7) return `${diffDays}d ago`;

	return new Intl.DateTimeFormat('en-GB', {
		day: 'numeric',
		month: 'short'
	}).format(target);
}
