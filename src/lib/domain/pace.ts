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

export function formatDistanceMeters(meters: number): string {
	return `${Math.round(meters).toLocaleString('en-US')} m`;
}

export function formatDistanceKm(meters: number, decimals = 1): string {
	const km = meters / 1000;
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
