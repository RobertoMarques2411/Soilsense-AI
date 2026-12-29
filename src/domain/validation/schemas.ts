import { z } from 'zod'

export const DemoSessionSchema = z.object({
  version: z.literal(1),
  sessionId: z.string().min(1),
  user: z.object({
    id: z.string().min(1),
    displayName: z.string().min(1),
    role: z.enum(['demo_visitor', 'local_prototype_user']),
    experienceLevel: z.enum(['beginner', 'intermediate', 'experienced']),
    language: z.enum(['en', 'id', 'tet']),
    isDemo: z.boolean(),
  }),
  mode: z.enum(['demo', 'none']),
  createdAt: z.string(),
  expiresAt: z.string(),
  onboardingCompleted: z.boolean(),
})

export const UserPreferenceSchema = z.object({
  version: z.literal(1),
  language: z.enum(['en', 'id', 'tet']),
  theme: z.enum(['light', 'dark']),
  favoriteCropIds: z.array(z.string()),
  bookmarkedArticleSlugs: z.array(z.string()),
  readArticleSlugs: z.array(z.string()),
  scoringWeights: z.object({
    chemical: z.number().min(0).max(1),
    physical: z.number().min(0).max(1),
    biological: z.number().min(0).max(1),
  }),
})

export const GardenFormSchema = z.object({
  name: z.string().trim().min(2, 'Garden name must be at least 2 characters.').max(80),
  description: z.string().max(400).default(''),
  locationLabel: z.string().trim().min(2, 'Please provide a simple location label (e.g., Backyard).').max(80),
  gardenType: z.enum(['backyard', 'raised_bed', 'container', 'small_plot', 'community']),
  growingMedium: z.string().trim().min(2, 'Describe the soil or growing medium.').max(120),
  plantingArea: z.number().positive('Area must be greater than zero.').nullable(),
  areaUnit: z.enum(['m2', 'ft2', 'pots']),
  sunlightExposure: z.enum(['full_sun', 'partial_shade', 'low_light', 'unknown']),
  notes: z.string().max(1000).default(''),
})
