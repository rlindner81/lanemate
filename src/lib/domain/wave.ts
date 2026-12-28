import type { Member, RhythmPause, Session } from './types';

export interface MemberWeekStatus {
	userId: string;
	displayName: string;
	accentKey: Member['accentKey'];
	sessionsCount: number;
	targetSessions: number;
	isPaused: boolean;
	pauseReason: string | null;
	satisfied: boolean;
}

export interface WeekSummary {
	weekStart: string; // ISO Monday YYYY-MM-DD
	allSatisfied: boolean;
	members: MemberWeekStatus[];
}

export interface RhythmResult {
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
 * Computes the forgiving weekly Rhythm streak across all Circle members (2–6 people).
 * Each session is bucketed into the ISO week (Mon–Sun) of that Member's local timezone.
 * A week counts if every member either meets their `weeklyTargetSessions` OR has a `RhythmPause`
 * for that week. The current in-progress week adds +1 if already satisfied, and never
 * breaks an active streak from previous completed weeks.
 */
export function computeWeeklyRhythm(
	sessions: ReadonlyArray<Pick<Session, 'userId' | 'occurredAt'>>,
	pauses: ReadonlyArray<Pick<RhythmPause, 'userId' | 'weekStart' | 'reason'>>,
	members: ReadonlyArray<
		Pick<Member, 'id' | 'displayName' | 'accentKey' | 'timezone' | 'weeklyTargetSessions'>
	>,
	now: Date = new Date(),
	historyWeeks = 6
): RhythmResult {
	const memberMap = new Map(members.map((m) => [m.id, m]));

	const counts = new Map<string, number>();
	for (const session of sessions) {
		const member = memberMap.get(session.userId);
		if (!member) continue;
		const weekStart = getLocalIsoWeekStart(session.occurredAt, member.timezone);
		const key = `${session.userId}::${weekStart}`;
		counts.set(key, (counts.get(key) ?? 0) + 1);
	}

	const pauseMap = new Map<string, string | null>();
	for (const pause of pauses) {
		pauseMap.set(`${pause.userId}::${pause.weekStart}`, pause.reason);
	}

	const referenceTz = members[0]?.timezone ?? 'UTC';
	const currentWeekStart = getLocalIsoWeekStart(now, referenceTz);

	function evaluateWeek(weekStart: string): WeekSummary {
		const memberStatuses: MemberWeekStatus[] = members.map((member) => {
			const key = `${member.id}::${weekStart}`;
			const sessionsCount = counts.get(key) ?? 0;
			const isPaused = pauseMap.has(key);
			const pauseReason = pauseMap.get(key) ?? null;
			const targetSessions = Math.max(1, member.weeklyTargetSessions);
			const satisfied = isPaused || sessionsCount >= targetSessions;

			return {
				userId: member.id,
				displayName: member.displayName,
				accentKey: member.accentKey,
				sessionsCount,
				targetSessions,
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
