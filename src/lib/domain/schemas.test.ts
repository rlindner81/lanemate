import { describe, expect, it } from 'vitest';
import {
	createChallengeSchema,
	createPingSchema,
	createSessionSchema,
	createSpotSchema
} from './schemas';

describe('Zod validation schemas across all three sports', () => {
	it('validates swimming, running, and cycling session bounds', () => {
		expect(
			createSessionSchema.safeParse({
				sport: 'swimming',
				spotId: 'pool-1',
				distanceMeters: 1500,
				lanesCount: 30,
				durationMinutes: 32,
				waterTempC: 24,
				elevationGainMeters: null,
				vibe: 'smooth',
				note: 'Nice morning set',
				photoRef: null
			}).success
		).toBe(true);

		expect(
			createSessionSchema.safeParse({
				sport: 'cycling',
				spotId: 'ride-1',
				distanceMeters: 62_000,
				lanesCount: null,
				durationMinutes: 145,
				waterTempC: null,
				elevationGainMeters: 640,
				vibe: 'tailwind',
				note: 'Great café stop in Ettlingen',
				photoRef: null
			}).success
		).toBe(true);

		// Too short for running (< 500m)
		expect(
			createSessionSchema.safeParse({
				sport: 'running',
				spotId: null,
				distanceMeters: 200,
				lanesCount: null,
				durationMinutes: null,
				waterTempC: null,
				elevationGainMeters: null,
				vibe: null,
				note: null,
				photoRef: null
			}).success
		).toBe(false);
	});

	it('validates spots for pools and routes', () => {
		expect(
			createSpotSchema.safeParse({
				sport: 'running',
				name: 'Mainufer Promenade',
				city: 'Frankfurt',
				countryCode: 'DE',
				spotType: 'road',
				lengthMeters: null,
				defaultDistanceMeters: 10_000,
				elevationGainMeters: 35,
				notes: 'Flat river path'
			}).success
		).toBe(true);
	});

	it('requires targetValue for co-op challenges and validates pings', () => {
		expect(
			createChallengeSchema.safeParse({
				title: 'Ride 120 km together',
				mode: 'coop',
				metric: 'distance_meters',
				targetValue: null,
				durationDays: 7
			}).success
		).toBe(false);

		expect(
			createPingSchema.safeParse({
				presetKey: 'heading_out',
				message: 'Lacing up now 👟'
			}).success
		).toBe(true);
	});
});
