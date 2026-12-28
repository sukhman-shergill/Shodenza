// Real Ayurvedic Pharmacopoeia of India (API) / NMPB regulatory limits
// (patent §2.2 layer 5 — "API-Compliant Smart Contract" — and §5.1 benefits,
// which names these exact figures: Pb<=10ppm, As<=3ppm, Cd<=0.3ppm, Hg<=1ppm).
// This replaces the old WHO/AYUSH figures in the pre-revamp
// `src/lib/ai/quality-standards.ts`, which did not match the patent's claimed
// thresholds and must not be used for compliance decisions going forward.

export const API_HEAVY_METAL_LIMITS_PPM = {
  pb: 10, // Lead
  as: 3, // Arsenic
  cd: 0.3, // Cadmium
  hg: 1, // Mercury
} as const;

// Aflatoxin B1 limit per API/NMPB guidance for botanical raw drugs (µg/kg).
export const API_AFLATOXIN_B1_LIMIT_PPB = 5;

// Total microbial count limit (CFU/g) per API general monograph requirements
// for raw herbal drugs intended for internal use.
export const API_MICROBIAL_LIMIT_CFU_PER_G = 100000;

export interface HeavyMetalReadingPpm {
  pb: number;
  as: number;
  cd: number;
  hg: number;
}

export interface HeavyMetalCheckResult {
  pb: { value: number; limit: number; pass: boolean };
  as: { value: number; limit: number; pass: boolean };
  cd: { value: number; limit: number; pass: boolean };
  hg: { value: number; limit: number; pass: boolean };
  pass: boolean;
}

export function checkHeavyMetals(
  reading: HeavyMetalReadingPpm,
): HeavyMetalCheckResult {
  const pb = {
    value: reading.pb,
    limit: API_HEAVY_METAL_LIMITS_PPM.pb,
    pass: reading.pb <= API_HEAVY_METAL_LIMITS_PPM.pb,
  };
  const as_ = {
    value: reading.as,
    limit: API_HEAVY_METAL_LIMITS_PPM.as,
    pass: reading.as <= API_HEAVY_METAL_LIMITS_PPM.as,
  };
  const cd = {
    value: reading.cd,
    limit: API_HEAVY_METAL_LIMITS_PPM.cd,
    pass: reading.cd <= API_HEAVY_METAL_LIMITS_PPM.cd,
  };
  const hg = {
    value: reading.hg,
    limit: API_HEAVY_METAL_LIMITS_PPM.hg,
    pass: reading.hg <= API_HEAVY_METAL_LIMITS_PPM.hg,
  };

  return {
    pb,
    as: as_,
    cd,
    hg,
    pass: pb.pass && as_.pass && cd.pass && hg.pass,
  };
}

export interface ComplianceEvaluationInput {
  heavyMetals: HeavyMetalReadingPpm;
  aflatoxinB1PpB: number;
  microbialCfuPerG: number;
}

export interface ComplianceEvaluationResult {
  heavyMetals: HeavyMetalCheckResult;
  aflatoxinPass: boolean;
  microbialPass: boolean;
  overallPass: boolean;
}

export function evaluateCompliance(
  input: ComplianceEvaluationInput,
): ComplianceEvaluationResult {
  const heavyMetals = checkHeavyMetals(input.heavyMetals);
  const aflatoxinPass = input.aflatoxinB1PpB <= API_AFLATOXIN_B1_LIMIT_PPB;
  const microbialPass =
    input.microbialCfuPerG <= API_MICROBIAL_LIMIT_CFU_PER_G;

  return {
    heavyMetals,
    aflatoxinPass,
    microbialPass,
    overallPass: heavyMetals.pass && aflatoxinPass && microbialPass,
  };
}

/** Compliance-evidence score (0-100) feeding the multi-modal risk-fusion engine. */
export function complianceEvidenceScore(
  result: ComplianceEvaluationResult,
): number {
  const checks = [
    result.heavyMetals.pb.pass,
    result.heavyMetals.as.pass,
    result.heavyMetals.cd.pass,
    result.heavyMetals.hg.pass,
    result.aflatoxinPass,
    result.microbialPass,
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
}
