// Real chemometric signal processing for the "Spectroscopic & Quality
// Enforcement Layer" (patent §2.2 layer 4): standard preprocessing
// (Standard Normal Variate, Savitzky-Golay first derivative) plus a
// spectral-angle/Euclidean distance-to-reference-centroid purity index,
// applied to real NIR wavelength/absorbance data a lab uploads (e.g. a CSV
// export from a portable NIR spectrometer).
//
// This is the honest scope for a software-side prototype without physical
// spectrometer hardware in the loop: a trained CNN-LSTM (per the IDF) needs
// a real labeled spectral dataset to be more than a random-weight classifier,
// which this session cannot fabricate. Reference-spectrum distance matching
// is itself a standard, real chemometric method (used long before deep
// learning became common) and works from as little as one verified
// reference scan per species — the CNN-LSTM in `ml_pipeline/` is the
// documented upgrade path once enough labeled scans have been collected.

export interface Spectrum {
  wavelengths: number[];
  absorbance: number[];
}

/** Standard Normal Variate normalization: removes multiplicative scatter effects common in NIR reflectance data. */
export function standardNormalVariate(values: number[]): number[] {
  const n = values.length;
  if (n === 0) return [];
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const variance =
    values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / n;
  const std = Math.sqrt(variance) || 1;
  return values.map((v) => (v - mean) / std);
}

/** Savitzky-Golay first-derivative smoothing (5-point quadratic filter, standard coefficients [-2,-1,0,1,2]/10). Sharpens overlapping absorption bands and removes baseline drift. */
export function savitzkyGolayFirstDerivative(values: number[]): number[] {
  const n = values.length;
  const out = new Array(n).fill(0);
  const coeffs = [-2, -1, 0, 1, 2];
  const norm = 10;

  for (let i = 0; i < n; i++) {
    let sum = 0;
    let weightTotal = 0;
    for (let k = -2; k <= 2; k++) {
      const idx = i + k;
      if (idx < 0 || idx >= n) continue;
      sum += coeffs[k + 2] * values[idx];
      weightTotal += Math.abs(coeffs[k + 2]);
    }
    out[i] = weightTotal > 0 ? sum / (norm * (weightTotal / 6)) : 0;
  }
  return out;
}

export function preprocessSpectrum(spectrum: Spectrum): number[] {
  const snv = standardNormalVariate(spectrum.absorbance);
  return savitzkyGolayFirstDerivative(snv);
}

/** Resample a spectrum onto a target wavelength grid via linear interpolation, so scans from different instruments/resolutions can be compared. */
export function resampleToGrid(
  spectrum: Spectrum,
  targetWavelengths: number[],
): number[] {
  const { wavelengths, absorbance } = spectrum;
  return targetWavelengths.map((target) => {
    if (target <= wavelengths[0]) return absorbance[0];
    if (target >= wavelengths[wavelengths.length - 1])
      return absorbance[absorbance.length - 1];

    let i = 0;
    while (i < wavelengths.length - 1 && wavelengths[i + 1] < target) i++;
    const x0 = wavelengths[i];
    const x1 = wavelengths[i + 1];
    const y0 = absorbance[i];
    const y1 = absorbance[i + 1];
    const t = x1 === x0 ? 0 : (target - x0) / (x1 - x0);
    return y0 + t * (y1 - y0);
  });
}

/** Euclidean distance between two equal-length preprocessed spectra. */
export function spectralDistance(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  let sumSq = 0;
  for (let i = 0; i < n; i++) sumSq += (a[i] - b[i]) ** 2;
  return Math.sqrt(sumSq / Math.max(n, 1));
}

/** Spectral Angle Mapper: angle (radians) between two spectra treated as vectors — scale-invariant, standard in remote-sensing/chemometric spectral matching. */
export function spectralAngle(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < n; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  if (denom === 0) return Math.PI / 2;
  const cos = Math.max(-1, Math.min(1, dot / denom));
  return Math.acos(cos);
}

export interface PurityAssessment {
  purityIndex: number; // 0-100
  distance: number;
  angleRadians: number;
  adulterationFlag: boolean;
}

/** Compare a submitted scan against a reference centroid spectrum for the claimed species. */
export function assessPurity(
  sample: Spectrum,
  reference: Spectrum,
): PurityAssessment {
  const grid = reference.wavelengths;
  const sampleResampled = preprocessSpectrum({
    wavelengths: grid,
    absorbance: resampleToGrid(sample, grid),
  });
  const referenceProcessed = preprocessSpectrum(reference);

  const distance = spectralDistance(sampleResampled, referenceProcessed);
  const angle = spectralAngle(sampleResampled, referenceProcessed);

  // Empirical mapping: angle of 0 -> perfect match (100); >=0.35 rad (~20deg,
  // a substantial spectral mismatch in first-derivative SNV space) -> 0.
  const purityIndex = Math.max(0, Math.round(100 * (1 - angle / 0.35)));

  return {
    purityIndex,
    distance,
    angleRadians: angle,
    adulterationFlag: purityIndex < 60,
  };
}

/** NIR-evidence score (0-100) feeding the multi-modal risk-fusion engine. */
export function nirEvidenceScore(purityIndex: number): number {
  return Math.max(0, Math.min(100, purityIndex));
}
