// Real statistical geographic-provenance verification for the "Spectroscopic
// & Quality Enforcement Layer" (patent §2.2 layer 4 / benefits §5.1): compares
// a real Isotope Ratio Mass Spectrometry (IRMS) result a lab submits (δ13C,
// δ15N, δ18O) against the claimed-origin region's reference isotope ranges.

export interface IsotopeReading {
  d13C: number;
  d15N: number;
  d18O: number;
}

export interface IsotopeRange {
  min: number;
  max: number;
}

export interface RegionIsotopeProfile {
  d13C: IsotopeRange;
  d15N: IsotopeRange;
  d18O: IsotopeRange;
}

function rangeMidpointAndStd(range: IsotopeRange): { mean: number; std: number } {
  const mean = (range.min + range.max) / 2;
  // Treat the published range as a ~95% interval (±2 std) — standard
  // convention for summarizing isotope reference ranges in the literature.
  const std = (range.max - range.min) / 4 || 0.01;
  return { mean, std };
}

function zScore(value: number, range: IsotopeRange): number {
  const { mean, std } = rangeMidpointAndStd(range);
  return (value - mean) / std;
}

export interface IsotopeMatchResult {
  zScores: { d13C: number; d15N: number; d18O: number };
  combinedZScore: number;
  geographicMatch: boolean;
}

/** Compare a sample's isotope ratios against the claimed region's reference profile. */
export function evaluateIsotopeMatch(
  sample: IsotopeReading,
  reference: RegionIsotopeProfile,
): IsotopeMatchResult {
  const zD13C = zScore(sample.d13C, reference.d13C);
  const zD15N = zScore(sample.d15N, reference.d15N);
  const zD18O = zScore(sample.d18O, reference.d18O);

  // Root-mean-square combination of the three independent z-scores.
  const combinedZScore = Math.sqrt(
    (zD13C ** 2 + zD15N ** 2 + zD18O ** 2) / 3,
  );

  return {
    zScores: { d13C: zD13C, d15N: zD15N, d18O: zD18O },
    combinedZScore,
    // Within ~2 combined standard deviations is treated as consistent with the claimed origin.
    geographicMatch: combinedZScore <= 2,
  };
}

/** Isotope-evidence score (0-100) feeding the multi-modal risk-fusion engine. */
export function isotopeEvidenceScore(combinedZScore: number): number {
  if (combinedZScore <= 1) return 100;
  if (combinedZScore >= 4) return 0;
  return Math.round(100 - ((combinedZScore - 1) / 3) * 100);
}
