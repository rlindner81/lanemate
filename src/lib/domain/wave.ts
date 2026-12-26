import type { Swimmer, Swim, WavePause } from './types';

export interface MemberWeekStatus {
	userId: string;
	displayName: string;
	accentKey: Swimmer['accentKey'];
	swimsCount: number;
	targetSwims: number;
	isPaused: boolean;
	pauseReason: string | null;
	satisfied: boolean;
}

export interface WeekSummary {
	weekStart: string; // ISO Monday YYYY-MM-DD
	allSatisfied: boolean;
	members: MemberWeekStatus[];
}

export interface WaveResult {
	streakWeeks: number;
	currentWeekStart: string;
	currentWeek: WeekSummary;
	recentWeeks: WeekSummary[]; // Most recent first (up to 6 weeks)
}

/**
 * Extracts YYYY-MM-DD in the given IANA timezone and returns the ISO Monday (YYYY-MM-DD)
 * of that local date's week. Handles DST boundaries reliably without external libraries.
 */
export function getLocalIsoWeekStart(dateInput: Date | string, timezone: string): string {
	const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;

	const formatter = new Intl.DateTimeFormat('en-CA', {
		timeZone: timezone,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	});

	const parts = formatter.formatToParts(date);
	const year = Number(parts.find((p) => p.type === 'year')?.value);
	const month = Number(parts.find((p) => p.type === 'month')?.value);
	const day = Number(parts.find((p) => p.type === 'day')?.value);

	// Treat local calendar date as UTC midnight for clean day-of-week arithmetic
	const utcDate = new Date(Date.UTC(year, month - 1, day));
	const dayOfWeek = utcDate.getUTCDay(); // 0 = Sunday, 1 = Monday, ...
	const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
	utcDate.setUTCDate(utcDate.getUTCDate() + diffToMonday);

	return formatUtcDate(utcDate);
}

export function shiftIsoWeekStart(weekStart: string, deltaWeeks: number): string {
	const [y, m, d] = weekStart.split('-').map(Number);
	const utc = new Date(Date.UTC(y, m - 1, d + deltaWeeks * 7));
	return formatUtcDate(utc);
}

function formatUtcDate(utc: Date): string {
	const y = utc.getUTCFullYear();
	const m = String(utc.getUTCMonth() + 1).padStart(2, '0');
	const d = String(utc.getUTCDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}

/**
 * Computes the forgiving weekly Wave streak across all Lane members.
 * Each swim is bucketed into the ISO week (Mon–Sun) of that Swimmer's local timezone.
 * A week counts if every member either meets their `weeklyTargetSwims` OR has a `WavePause`
 * for that week. The current in-progress week adds +1 if already satisfied, and never
 * breaks an active streak from previous completed weeks.
 */
export function computeWeeklyWave(
	swims: ReadonlyArray<Pick<Swim, 'userId' | 'swamAt'>>,
	pauses: ReadonlyArray<Pick<WavePause, 'userId' | 'weekStart' | 'reason'>>,
	members: ReadonlyArray<
		Pick<Swimmer, 'id' | 'displayName' | 'accentKey' | 'timezone' | 'weeklyTargetSwims'>
	>,
	now: Date = new Date(),
	historyWeeks = 6
): WaveResult {
	const memberMap = new Map(members.map((m) => [m.id, m]));

	// Count swims per (userId, localWeekStart)
	const counts = new Map<string, number>();
	for (const swim of swims) {
		const member = memberMap.get(swim.userId);
		if (!member) continue;
		const weekStart = getLocalIsoWeekStart(swim.swamAt, member.timezone);
		const key = `${swim.userId}::${weekStart}`;
		counts.set(key, (counts.get(key) ?? 0) + 1);
	}

	// Index pauses per (userId, weekStart)
	const pauseMap = new Map<string, string | null>();
	for (const pause of pauses) {
		pauseMap.set(`${pause.userId}::${pause.weekStart}`, pause.reason);
	}

	// Reference current week using the first member's timezone (or UTC fallback)
	const referenceTz = members[0]?.timezone ?? 'UTC';
	const currentWeekStart = getLocalIsoWeekStart(now, referenceTz);

	function evaluateWeek(weekStart: string): WeekSummary {
		const memberStatuses: MemberWeekStatus[] = members.map((member) => {
			const key = `${member.id}::${weekStart}`;
			const swimsCount = counts.get(key) ?? 0;
			const isPaused = pauseMap.has(key);
			const pauseReason = pauseMap.get(key) ?? null;
			const targetSwims = Math.max(1, member.weeklyTargetSwims);
			const satisfied = isPaused || swimsCount >= targetSwims;

			return {
				userId: member.id,
				displayName: member.displayName,
				accentKey: member.accentKey,
				swimsCount,
				targetSwims,
				isPaused,
				pauseReason,
				satisfied
			};
		});

		const allSatisfied =
			memberStatuses.length > 0 && memberStatuses.every((m) => m.satisfied);

		return {
			weekStart,
			allSatisfied,
			members: memberStatuses
		};
	}

	const currentWeek = evaluateWeek(currentWeekStart);

	// Walk backward from last completed week to compute consecutive streak
	let streakWeeks = currentWeek.allSatisfied ? 1 : 0;
	for (let offset = -1; offset >= -52; offset--) {
		const wk = shiftIsoWeekStart(currentWeekStart, offset);
		const summary = evaluateWeek(wk);
		if (summary.allSatisfied) {
			streakWeeks += 1;
		} else {
			break;
		}
	}

	const recentWeeks: WeekSummary[] = [currentWeek];
	for (let offset = -1; offset > -historyWeeks; offset--) {
		recentWeeks.push(evaluateWeek(shiftIsoWeekStart(currentWeekStart, offset)));
	}

	return {
		streakWeeks,
		currentWeekStart,
		currentWeek,
		recentWeeks
	};
}
