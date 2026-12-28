import { z } from 'zod';
import { SPORT_CONFIG } from './sports';

export const sportSchema = z.enum(['swimming', 'running', 'cycling']);

export const spotTypeSchema = z.enum([
	'outdoor_pool',
	'indoor_pool',
	'open_water',
	'road',
	'trail',
	'track',
	'park',
	'road_ride',
	'gravel',
	'commute',
	'climb'
]);

export const createSessionSchema = z
	.object({
		sport: sportSchema,
		spotId: z.string().nullable(),
		distanceMeters: z.number().int().positive('Distance must be positive'),
		lanesCount: z.number().int().min(1).max(2000).nullable(),
		durationMinutes: z.number().int().min(1).max(1440).nullable(),
		waterTempC: z.number().min(0).max(40).nullable(),
		elevationGainMeters: z.number().int().min(0).max(10_000).nullable(),
		vibe: z.string().trim().min(1).max(40).nullable(),
		note: z.string().trim().max(280, 'Keep notes under 280 characters').nullable(),
		photoRef: z.string().nullable()
	})
	.superRefine((data, ctx) => {
		const cfg = SPORT_CONFIG[data.sport];
		if (data.distanceMeters < cfg.minDistanceMeters) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: `Minimum distance for ${cfg.label.toLowerCase()} is ${cfg.minDistanceMeters}m`,
				path: ['distanceMeters']
			});
		}
		if (data.distanceMeters > cfg.maxDistanceMeters) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: `Maximum distance for ${cfg.label.toLowerCase()} is ${cfg.maxDistanceMeters.toLocaleString('en-US')}m`,
				path: ['distanceMeters']
			});
		}
	});

export const createSpotSchema = z.object({
	sport: sportSchema,
	name: z.string().trim().min(2, 'Spot name is required').max(60),
	city: z.string().trim().min(2, 'City is required').max(40),
	countryCode: z.string().trim().min(2).max(4),
	spotType: spotTypeSchema,
	lengthMeters: z.union([z.literal(25), z.literal(50), z.null()]),
	defaultDistanceMeters: z.number().int().min(400).max(300_000).nullable(),
	elevationGainMeters: z.number().int().min(0).max(6000).nullable(),
	notes: z.string().trim().max(200).nullable()
});

export const createPingSchema = z.object({
	presetKey: z.string().trim().min(1).max(30),
	message: z.string().trim().min(1, 'Write a short ping').max(80, 'Max 80 characters')
});

export const createCommentSchema = z.object({
	body: z.string().trim().min(1, 'Write a reply').max(500, 'Max 500 characters')
});

export const createChallengeSchema = z
	.object({
		title: z.string().trim().min(3, 'Give the challenge a short name').max(60),
		mode: z.enum(['coop', 'duel']),
		metric: z.enum(['distance_meters', 'session_count']),
		targetValue: z.number().int().positive().nullable(),
		durationDays: z.number().int().min(1).max(60)
	})
	.refine((data) => data.mode !== 'coop' || (data.targetValue !== null && data.targetValue > 0), {
		message: 'Co-op challenges need a target goal',
		path: ['targetValue']
	});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type CreateSpotInput = z.infer<typeof createSpotSchema>;
export type CreatePingInput = z.infer<typeof createPingSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type CreateChallengeInput = z.infer<typeof createChallengeSchema>;
