import { z } from "zod";

export const onboardingAccountSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters."),
});

export const childSchema = z.object({
  preferredName: z.string().trim().min(1, "Add the name your child prefers."),
  birthdate: z.string().min(1, "Add a birthdate or approximate date."),
  pronouns: z.string().trim().optional(),
  strengths: z.string().trim().min(2, "Share at least one strength or interest."),
});

export const quickLogSchema = z.object({
  category: z.string().min(1, "Choose what you want to log."),
  value: z.string().trim().min(1, "Choose or enter a quick value."),
  note: z.string().trim().max(500, "Keep notes under 500 characters.").optional(),
  occurredAt: z.string().min(1),
  shared: z.boolean(),
});

export const eventLogSchema = z.object({
  before: z.string().trim().min(2, "Describe what was happening just before."),
  need: z.string().trim().min(2, "Add what your child may have needed or communicated."),
  happened: z.string().trim().min(2, "Describe what happened in neutral language."),
  strategies: z.string().trim().min(2, "Add at least one strategy that was tried."),
  helped: z.string().trim().min(2, "Note what appeared to help, even a little."),
  recoveryMinutes: z.coerce.number().min(0).max(1440).optional(),
  privateNote: z.string().trim().max(1000).optional(),
});

export const routineSchema = z.object({
  title: z.string().trim().min(2, "Name this routine."),
  timeLabel: z.string().trim().min(1, "Add a time or time of day."),
  steps: z.string().trim().min(2, "Add at least one step."),
  preferredNext: z.string().trim().optional(),
});

export const childGuideSchema = z.object({
  strengths: z.string().trim().max(1000, "Keep this section under 1,000 characters."),
  interests: z.string().trim().max(1000, "Keep this section under 1,000 characters."),
  communication: z.string().trim().max(1000, "Keep this section under 1,000 characters."),
  sensoryPreferences: z.string().trim().max(1000, "Keep this section under 1,000 characters."),
  stressSignals: z.string().trim().max(1000, "Keep this section under 1,000 characters."),
  helpfulStrategies: z.string().trim().max(1000, "Keep this section under 1,000 characters."),
  thingsToAvoid: z.string().trim().max(1000, "Keep this section under 1,000 characters."),
  dailyLivingNeeds: z.string().trim().max(1000, "Keep this section under 1,000 characters."),
  foodAndAllergies: z.string().trim().max(1000, "Keep this section under 1,000 characters."),
  safetyInformation: z.string().trim().max(1000, "Keep this section under 1,000 characters."),
  emergencyContacts: z.string().trim().max(1000, "Keep this section under 1,000 characters."),
});

export const goalSchema = z.object({
  title: z.string().trim().min(2, "Name the practical skill or routine."),
  nextStep: z.string().trim().min(2, "Add one small next step."),
  whyItMatters: z.string().trim().min(2, "Add why this matters to your family."),
});

export const invitationSchema = z.object({
  name: z.string().trim().min(2, "Add the person's name."),
  email: z.string().trim().email("Enter a valid email address."),
  role: z.string().min(1),
});

export const handoffSchema = z.object({
  sleep: z.string().trim().min(1, "Add a quick sleep note."),
  food: z.string().trim().min(1, "Add a food or hydration note."),
  mood: z.string().trim().min(1, "Add a mood note."),
  helped: z.string().trim().min(1, "Share what helped today."),
  positiveMoment: z.string().trim().min(2, "Celebrate one positive moment."),
  reminder: z.string().trim().optional(),
});

export const documentSchema = z.object({
  category: z.string().min(1, "Choose a category."),
  shared: z.boolean(),
});
