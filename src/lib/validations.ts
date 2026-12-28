import { z } from "zod";

// ─── Batch Registration Schema ───
export const registerBatchSchema = z.object({
  herbName: z
    .string()
    .min(2, "Herb name must be at least 2 characters")
    .max(100, "Herb name too long"),
  variety: z.string().max(200, "Variety name too long").optional().default(""),
  quantity: z
    .number({ message: "Quantity must be a number" })
    .positive("Quantity must be positive")
    .max(10000, "Maximum 10,000 kg per batch"),
  unit: z.enum(["kg", "g", "tonnes"], {
    message: "Unit must be kg, g, or tonnes",
  }),
  soilCondition: z
    .string()
    .max(500, "Soil condition notes too long")
    .optional()
    .default(""),
  notes: z.string().max(1000, "Notes too long").optional().default(""),
  geoLocation: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
      address: z.string().min(1, "Address is required"),
    })
    .optional(),
});

export type RegisterBatchInput = z.infer<typeof registerBatchSchema>;

// ─── Auth Login Schema ───
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;

// ─── User Registration Schema ───
export const registerUserSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(255, "Name too long"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number"),
  role: z.enum(["farmer", "fpo", "lab", "manufacturer", "consumer", "admin"], {
    message: "Invalid role",
  }),
  organization: z.string().max(255, "Organization name too long").optional(),
  location: z.string().max(500, "Location too long").optional(),
});

export type RegisterUserInput = z.infer<typeof registerUserSchema>;

// ─── Lab Report Schema ───
export const labReportSchema = z.object({
  batchId: z.string().min(1, "Batch ID is required"),
  overallGrade: z.enum(["A+", "A", "B", "C", "D", "F"], {
    message: "Invalid grade",
  }),
  qualityScore: z
    .number()
    .min(0, "Score must be between 0 and 100")
    .max(100, "Score must be between 0 and 100"),
  heavyMetals: z.object({
    lead: z.number().min(0),
    mercury: z.number().min(0),
    arsenic: z.number().min(0),
    cadmium: z.number().min(0),
    withinLimits: z.boolean(),
  }),
  microbialTest: z.object({
    totalCount: z.number().min(0),
    ecoli: z.boolean(),
    salmonella: z.boolean(),
    passed: z.boolean(),
  }),
  activePotency: z.object({
    compound: z.string().min(1),
    percentage: z.number().min(0).max(100),
    expectedMin: z.number().min(0),
    expectedMax: z.number().min(0),
    withinRange: z.boolean(),
  }),
  moistureContent: z.number().min(0).max(100),
  notes: z.string().max(2000, "Notes too long").optional(),
  isApproved: z.boolean(),
});

export type LabReportInput = z.infer<typeof labReportSchema>;

// ─── Supply Chain Event Schema ───
export const supplyChainEventSchema = z.object({
  batchId: z.string().min(1, "Batch ID is required"),
  eventType: z.enum([
    "genesis",
    "handover",
    "lab_received",
    "lab_tested",
    "lab_certified",
    "manufactured",
    "qr_generated",
    "dispatched",
  ]),
  description: z
    .string()
    .min(5, "Description must be at least 5 characters")
    .max(1000, "Description too long"),
  location: z.string().min(1, "Location is required"),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type SupplyChainEventInput = z.infer<typeof supplyChainEventSchema>;

// ─── Batch Search/Filter Schema ───
export const batchFilterSchema = z.object({
  status: z
    .enum([
      "harvested",
      "in_transit",
      "at_lab",
      "tested",
      "certified",
      "manufactured",
      "dispatched",
    ])
    .optional(),
  herbName: z.string().optional(),
  farmerId: z.string().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

export type BatchFilterInput = z.infer<typeof batchFilterSchema>;
