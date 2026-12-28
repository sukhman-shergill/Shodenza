/**
 * Shodenza Quality Standards & Grading System
 * WHO/AYUSH/FSSAI/API compliant standards for Ayurvedic herbs
 */

// These mirror the authoritative Ayurvedic Pharmacopoeia of India (API)
// limits used for real compliance decisions — see
// src/lib/science/pharmacopoeia.ts, which /api/compliance actually
// evaluates against. Keep the two in sync.
export const HEAVY_METAL_LIMITS = {
  lead: { limit: 10, unit: "ppm", standard: "API" },
  mercury: { limit: 1, unit: "ppm", standard: "API" },
  arsenic: { limit: 3, unit: "ppm", standard: "API" },
  cadmium: { limit: 0.3, unit: "ppm", standard: "API" },
} as const;

export const MICROBIAL_LIMITS = {
  totalBacterialCount: { limit: 100000, unit: "CFU/g", standard: "API" },
  yeastMold: { limit: 1000, unit: "CFU/g", standard: "FSSAI" },
  eColi: { limit: 0, unit: "presence", standard: "FSSAI" },
  salmonella: { limit: 0, unit: "presence", standard: "FSSAI" },
} as const;

export const PHYSICAL_LIMITS = {
  moistureMax: { limit: 12, unit: "%", standard: "API" },
  ashMax: { limit: 10, unit: "%", standard: "API" },
  foreignMatter: { limit: 2, unit: "%", standard: "API" },
} as const;

export interface GradeDefinition {
  minScore: number;
  label: string;
  description: string;
}

export const GRADES: Record<string, GradeDefinition> = {
  "A+": { minScore: 90, label: "Premium", description: "Exceeds all standards" },
  A: { minScore: 80, label: "High", description: "Meets all standards" },
  "B+": { minScore: 70, label: "Good", description: "Minor demerits" },
  B: { minScore: 60, label: "Acceptable", description: "Some improvements needed" },
  C: { minScore: 50, label: "Below Standard", description: "Requires remediation" },
  F: { minScore: 0, label: "Failed", description: "Does not meet minimum requirements" },
};

export function gradeFromScore(score: number): string {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B+";
  if (score >= 60) return "B";
  if (score >= 50) return "C";
  return "F";
}

export const CERTIFICATIONS = [
  { code: "FSSAI", name: "Food Safety and Standards Authority of India" },
  { code: "AYUSH", name: "Ministry of AYUSH" },
  { code: "GMP", name: "Good Manufacturing Practice" },
  { code: "WHO-GMP", name: "WHO GMP Standards" },
  { code: "ISO-22000", name: "Food Safety Management System" },
  { code: "ORGANIC", name: "India Organic / USDA Organic" },
  { code: "API", name: "Ayurvedic Pharmacopoeia of India" },
  { code: "GACP", name: "Good Agricultural & Collection Practices" },
] as const;

export interface QualityStandards {
  heavyMetals: typeof HEAVY_METAL_LIMITS;
  microbial: typeof MICROBIAL_LIMITS;
  physical: typeof PHYSICAL_LIMITS;
  grades: typeof GRADES;
  certifications: typeof CERTIFICATIONS;
}

export function getQualityStandards(): QualityStandards {
  return {
    heavyMetals: HEAVY_METAL_LIMITS,
    microbial: MICROBIAL_LIMITS,
    physical: PHYSICAL_LIMITS,
    grades: GRADES,
    certifications: CERTIFICATIONS,
  };
}
