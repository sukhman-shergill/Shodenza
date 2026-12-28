// Multi-modal AI fusion engine (patent §2.2 layer 5 — "Multi-Modal AI Scoring
// Layer"): combines whichever evidence scores currently exist for a batch
// into a single 0-100 Adulteration Risk Score.
//
// Honesty note: this is a deterministic, fully-explainable weighted-fusion
// function, not a trained federated-learning model. The IDF's "federated
// learning multi-modal engine" is a stated future-work upgrade — training
// one for real requires labeled multi-site data this session does not have
// and will not fabricate. Every input here is a genuine score computed from
// real submitted evidence (see dna-metabarcoding.ts, chemometrics.ts,
// isotope.ts, pharmacopoeia.ts, geofence.ts, fuzzy-extractor.ts); a factor
// that hasn't been submitted yet is simply excluded from the fusion rather
// than defaulted to a fabricated value.

export interface EvidenceScores {
  dnaScore?: number | null;
  nirScore?: number | null;
  isotopeScore?: number | null;
  pufIntegrityScore?: number | null;
  complianceScore?: number | null;
  tamperScore?: number | null;
}

// Weights reflect the IDF's own framing: DNA genesis identity and
// Pharmacopoeia compliance are treated as the two "essential" gating layers
// (§6 "Contribution & Essentiality of Features"), with the remaining
// physical-evidence layers weighted equally beneath them.
const WEIGHTS: Record<keyof EvidenceScores, number> = {
  dnaScore: 0.3,
  complianceScore: 0.25,
  nirScore: 0.15,
  isotopeScore: 0.1,
  pufIntegrityScore: 0.1,
  tamperScore: 0.1,
};

export interface RiskFusionResult {
  fusedTrustScore: number; // 0-100, higher = more trustworthy
  adulterationRiskScore: number; // 0-100, higher = higher risk (100 - trust)
  factorsUsed: (keyof EvidenceScores)[];
  breakdown: { factor: keyof EvidenceScores; score: number; weight: number }[];
}

export function fuseRiskScore(scores: EvidenceScores): RiskFusionResult {
  const breakdown: RiskFusionResult["breakdown"] = [];
  let weightedSum = 0;
  let weightTotal = 0;

  (Object.keys(WEIGHTS) as (keyof EvidenceScores)[]).forEach((key) => {
    const value = scores[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      const clamped = Math.max(0, Math.min(100, value));
      const weight = WEIGHTS[key];
      weightedSum += clamped * weight;
      weightTotal += weight;
      breakdown.push({ factor: key, score: clamped, weight });
    }
  });

  const fusedTrustScore =
    weightTotal > 0 ? Math.round(weightedSum / weightTotal) : 0;

  return {
    fusedTrustScore,
    adulterationRiskScore: 100 - fusedTrustScore,
    factorsUsed: breakdown.map((b) => b.factor),
    breakdown,
  };
}
