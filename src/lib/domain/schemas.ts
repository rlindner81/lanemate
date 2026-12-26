import { z } from 'zod';

export const vibeSchema = z.enum([
	'smooth',
	'tough',
	'freezing',
	'sun_drenched',
	'fast',
	'meditative'
]);

export const poolTypeSchema = z.enum(['outdoor_pool', 'indoor_pool', 'open_water']);

export const createSwimSchema = z.object({
	poolId: z.string().nullable(),
	distanceMeters: z.number().int().min(25, 'Minimum 25m').max(50000, 'Maximum 50,000m'),
	lanesCount: z.number().int().min(1).max(2000).nullable(),
	durationMinutes: z.number().int().min(1).max(600).nullable(),
	waterTempC: z.number().min(0).max(40).nullable(),
	vibe: vibeSchema.nullable(),
	note: z.string().trim().max(280, 'Keep notes under 280 characters').nullable(),
	photoRef: z.string().nullable()
});

export const createPoolSchema = z.object({
	name: z.string().trim().min(2, 'Pool name is required').max(60),
	city: z.string().trim().min(2, 'City is required').max(40),
	countryCode: z.string().trim().min(2).max(4),
	poolType: poolTypeSchema,
	lengthMeters: z.union([z.literal(25), z.literal(50), z.null()]),
	notes: z.string().trim().max(200).nullable()
});

export const createSplashSchema = z.object({
	presetKey: z.enum(['heading_out', 'your_turn', 'pool_check', 'custom']),
	message: z.string().trim().min(1, 'Write a short splash').max(80, 'Max 80 characters')
});

export const createCommentSchema = z.object({
	body: z.string().trim().min(1, 'Write a reply').max(500, 'Max 500 characters')
});

export const createChallengeSchema = z
	.object({
		title: z.string().trim().min(3, 'Give the challenge a short name').max(60),
		mode: z.enum(['coop', 'duel']),
		metric: z.enum(['distance_meters', 'swim_count']),
		targetValue: z.number().int().positive().nullable(),
		durationDays: z.number().int().min(1).max(60)
	})
	.refine((data) => data.mode !== 'coop' || (data.targetValue !== null && data.targetValue > 0), {
		message: 'Co-op challenges need a target goal',
		path: ['targetValue']
	});

export type CreateSwimInput = z.infer<typeof createSwimSchema>;
export type CreatePoolInput = z.infer<typeof createPoolSchema>;
export type CreateSplashInput = z.infer<typeof createSplashSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type CreateChallengeInput = z.infer<typeof createChallengeSchema>;
