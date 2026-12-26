import { describe, expect, it } from 'vitest';
import { createChallengeSchema, createPoolSchema, createSwimSchema } from './schemas';

describe('Zod domain schemas', () => {
	it('validates a valid swim payload', () => {
		const parsed = createSwimSchema.safeParse({
			poolId: 'pool-nordbad',
			distanceMeters: 1500,
			lanesCount: 30,
			durationMinutes: 32,
			waterTempC: 23,
			vibe: 'smooth',
			note: 'Quiet lane 4 before work',
			photoRef: null
		});
		expect(parsed.success).toBe(true);
	});

	it('rejects out-of-range swim distance', () => {
		const parsed = createSwimSchema.safeParse({
			poolId: null,
			distanceMeters: 0,
			lanesCount: null,
			durationMinutes: null,
			waterTempC: null,
			vibe: null,
			note: null,
			photoRef: null
		});
		expect(parsed.success).toBe(false);
	});

	it('requires targetValue for co-op challenges', () => {
		const parsed = createChallengeSchema.safeParse({
			title: 'Team 10k',
			mode: 'coop',
			metric: 'distance_meters',
			targetValue: null,
			durationDays: 7
		});
		expect(parsed.success).toBe(false);
	});

	it('validates pool creation', () => {
		const parsed = createPoolSchema.safeParse({
			name: 'Hallenbad Hasenleiser',
			city: 'Heidelberg',
			countryCode: 'DE',
			poolType: 'indoor_pool',
			lengthMeters: 25,
			notes: 'Fast lane (Schnellschwimmbahn) usually calm after 18:30'
		});
		expect(parsed.success).toBe(true);
	});
});
