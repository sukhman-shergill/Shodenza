import type { Batch } from "@/lib/types";
import {
  assessPurity,
  nirEvidenceScore,
  type Spectrum,
} from "@/lib/science/chemometrics";
import {
  evaluateIsotopeMatch,
  isotopeEvidenceScore,
  type IsotopeReading,
  type RegionIsotopeProfile,
} from "@/lib/science/isotope";
import {
  complianceEvidenceScore,
  evaluateCompliance,
  type ComplianceEvaluationResult,
} from "@/lib/science/pharmacopoeia";
import { tamperEvidenceScore } from "@/lib/science/geofence";
import { fuseRiskScore, type RiskFusionResult } from "@/lib/science/risk-fusion";

/**
 * Interactive Prototype Showcase Engine (browser- and server-safe).
 *
 * When a live Neon Postgres DB or Hardhat RPC node is unreachable (e.g., on a
 * public preview or fresh clone), `/verify`, `/explorer`, and the Lab
 * Spectroscopy console can transparently display these 3 clearly-badged
 * prototype scenarios. Every quantitative score below is computed LIVE by
 * Shodenza's real scientific libraries under `src/lib/science/*`:
 *   - SNV + Savitzky-Golay + Spectral Angle Mapper (chemometrics.ts)
 *   - IRMS δ13C / δ15N / δ18O z-score terroir match (isotope.ts)
 *   - Ayurvedic Pharmacopoeia of India limits (pharmacopoeia.ts)
 *   - Weighted multi-modal risk fusion (risk-fusion.ts)
 */

export const NIR_WAVELENGTHS: number[] = [
  900, 940, 980, 1020, 1060, 1100, 1140, 1180, 1220, 1260,
  1300, 1340, 1380, 1420, 1460, 1500, 1540, 1580, 1620, 1660, 1700,
];

export const REFERENCE_SPECTRA: Record<string, Spectrum> = {
  Ashwagandha: {
    wavelengths: NIR_WAVELENGTHS,
    absorbance: [
      0.18, 0.21, 0.25, 0.29, 0.26, 0.24, 0.31, 0.39, 0.44, 0.37,
      0.34, 0.42, 0.56, 0.68, 0.74, 0.66, 0.52, 0.45, 0.41, 0.36, 0.32,
    ],
  },
  Turmeric: {
    wavelengths: NIR_WAVELENGTHS,
    absorbance: [
      0.22, 0.27, 0.34, 0.38, 0.35, 0.30, 0.33, 0.42, 0.48, 0.46,
      0.40, 0.47, 0.61, 0.72, 0.79, 0.71, 0.58, 0.49, 0.44, 0.39, 0.35,
    ],
  },
  Tulsi: {
    wavelengths: NIR_WAVELENGTHS,
    absorbance: [
      0.15, 0.19, 0.23, 0.26, 0.28, 0.31, 0.35, 0.40, 0.43, 0.39,
      0.36, 0.44, 0.59, 0.69, 0.71, 0.62, 0.50, 0.46, 0.42, 0.37, 0.31,
    ],
  },
};

export const REFERENCE_ISOTOPE_PROFILES: Record<
  string,
  { regionLabel: string; profile: RegionIsotopeProfile }
> = {
  "Neemuch, Madhya Pradesh": {
    regionLabel: "Malwa Plateau (Neemuch, MP)",
    profile: {
      d13C: { min: -28.8, max: -26.2 },
      d15N: { min: 2.1, max: 4.5 },
      d18O: { min: 21.0, max: 24.4 },
    },
  },
  "Erode, Tamil Nadu": {
    regionLabel: "Cauvery Basin (Erode, TN)",
    profile: {
      d13C: { min: -29.2, max: -26.8 },
      d15N: { min: 3.0, max: 5.6 },
      d18O: { min: 19.2, max: 22.8 },
    },
  },
  "Haridwar, Uttarakhand": {
    regionLabel: "Himalayan Foothills (Haridwar, UK)",
    profile: {
      d13C: { min: -30.5, max: -27.8 },
      d15N: { min: 1.2, max: 3.4 },
      d18O: { min: 16.0, max: 19.5 },
    },
  },
};

export interface DemoBatchBundle {
  batch: Batch;
  outcome: "verified" | "quarantined" | "adulterated";
  outcomeHeadline: string;
  outcomeDetail: string;
  dna: {
    marker: "its2" | "rbcl";
    accession: string;
    declaredSpecies: string;
    matchedCommonName: string;
    matchedLatinName: string;
    percentIdentity: number;
    sequenceSha256: string;
    dnaScore: number;
  };
  puf: {
    deviceId: string;
    mcu: string;
    totalPackets: number;
    validSignatures: number;
    fuzzyExtractorToleranceBits: number;
    integrityScore: number;
    offlineCacheSynced: boolean;
    sensors: {
      soilNpk: string;
      soilPh: number;
      soilMoisture: number;
      tempC: number;
      humidityPct: number;
      pressureHpa: number;
      vibrationG: number;
    };
  };
  logistics: {
    geofenceName: string;
    breachCount: number;
    enclosureSealed: boolean;
    breachDetail?: string;
    tamperScore: number;
  };
  nir: {
    wavelengths: number[];
    referenceAbsorbance: number[];
    sampleAbsorbance: number[];
    purityIndex: number;
    spectralAngleRad: number;
    adulterationFlag: boolean;
    note: string;
  };
  isotope: {
    regionLabel: string;
    reading: IsotopeReading;
    profile: RegionIsotopeProfile;
    combinedZScore: number;
    geographicMatch: boolean;
    score: number;
  };
  compliance: {
    aflatoxinB1PpB: number;
    microbialCfuPerG: number;
    evaluation: ComplianceEvaluationResult;
    score: number;
  };
  risk: RiskFusionResult;
}

function buildBundle(config: {
  batch: Batch;
  outcome: DemoBatchBundle["outcome"];
  outcomeHeadline: string;
  outcomeDetail: string;
  dna: Omit<DemoBatchBundle["dna"], "dnaScore">;
  puf: Omit<DemoBatchBundle["puf"], "integrityScore">;
  logistics: Omit<DemoBatchBundle["logistics"], "tamperScore">;
  sampleAbsorbance: number[];
  nirNote: string;
  isotopeReading: IsotopeReading;
  isotopeRegionKey: string;
  heavyMetalsPpm: { pb: number; as: number; cd: number; hg: number };
  aflatoxinB1PpB: number;
  microbialCfuPerG: number;
}): DemoBatchBundle {
  const refSpec = REFERENCE_SPECTRA[config.batch.herbName] ?? REFERENCE_SPECTRA.Ashwagandha;
  const nirEval = assessPurity(
    { wavelengths: refSpec.wavelengths, absorbance: config.sampleAbsorbance },
    refSpec,
  );
  const isoRef =
    REFERENCE_ISOTOPE_PROFILES[config.isotopeRegionKey] ??
    REFERENCE_ISOTOPE_PROFILES["Neemuch, Madhya Pradesh"];
  const isoEval = evaluateIsotopeMatch(config.isotopeReading, isoRef.profile);
  const compEval = evaluateCompliance({
    heavyMetals: config.heavyMetalsPpm,
    aflatoxinB1PpB: config.aflatoxinB1PpB,
    microbialCfuPerG: config.microbialCfuPerG,
  });

  const speciesMatches =
    config.dna.matchedCommonName.toLowerCase() === config.batch.herbName.toLowerCase();
  const dnaScore = speciesMatches
    ? config.dna.percentIdentity >= 97
      ? 100
      : config.dna.percentIdentity <= 80
        ? 0
        : Math.round(((config.dna.percentIdentity - 80) / 17) * 100)
    : 0;
  const pufIntegrityScore = Math.round(
    (config.puf.validSignatures / Math.max(config.puf.totalPackets, 1)) * 100,
  );
  const tamperScore = tamperEvidenceScore(config.logistics.breachCount);
  const complianceScore = complianceEvidenceScore(compEval);
  const nirScore = nirEvidenceScore(nirEval.purityIndex);
  const isotopeScore = isotopeEvidenceScore(isoEval.combinedZScore);

  const risk = fuseRiskScore({
    dnaScore,
    complianceScore,
    nirScore,
    isotopeScore,
    pufIntegrityScore,
    tamperScore,
  });

  return {
    batch: config.batch,
    outcome: config.outcome,
    outcomeHeadline: config.outcomeHeadline,
    outcomeDetail: config.outcomeDetail,
    dna: { ...config.dna, dnaScore },
    puf: { ...config.puf, integrityScore: pufIntegrityScore },
    logistics: { ...config.logistics, tamperScore },
    nir: {
      wavelengths: refSpec.wavelengths,
      referenceAbsorbance: refSpec.absorbance,
      sampleAbsorbance: config.sampleAbsorbance,
      purityIndex: nirEval.purityIndex,
      spectralAngleRad: nirEval.angleRadians,
      adulterationFlag: nirEval.adulterationFlag,
      note: config.nirNote,
    },
    isotope: {
      regionLabel: isoRef.regionLabel,
      reading: config.isotopeReading,
      profile: isoRef.profile,
      combinedZScore: isoEval.combinedZScore,
      geographicMatch: isoEval.geographicMatch,
      score: isotopeScore,
    },
    compliance: {
      aflatoxinB1PpB: config.aflatoxinB1PpB,
      microbialCfuPerG: config.microbialCfuPerG,
      evaluation: compEval,
      score: complianceScore,
    },
    risk,
  };
}

export const DEMO_BATCH_BUNDLES: DemoBatchBundle[] = [
  buildBundle({
    outcome: "verified",
    outcomeHeadline: "Verified Authentic — All 6 Patent Layers Passed",
    outcomeDetail:
      "ITS2 DNA metabarcoding, SRAM-PUF telemetry signatures, geofenced cold-chain, portable NIR chemometrics, stable isotopes, and API pharmacopoeia limits all verified.",
    batch: {
      id: "demo-shz-001",
      batchId: "SHZ-ASH-2026-001",
      herbName: "Ashwagandha",
      herbVariety: "Withania somnifera (Nagori Root)",
      status: "certified",
      farmerName: "Ramesh Patel (Demo Farmer)",
      farmerId: "FARM-MP-01",
      quantity: 120,
      unit: "kg",
      harvestDate: "2026-10-14T06:30:00Z",
      geoLocation: { lat: 24.4764, lng: 74.8725, address: "Neemuch, Madhya Pradesh" },
      qualityScore: 96,
      overallGrade: "A+",
      blockchainTxHash: "0x8a4e91c7d32b4f6e01ab2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef",
      events: [
        {
          id: "evt-101",
          eventType: "genesis",
          actorName: "Ramesh Patel",
          actorRole: "farmer",
          description: "Geo-tagged harvest anchored with ITS2 DNA SHA-256 genesis hash",
          location: "Neemuch, MP",
          timestamp: "2026-10-14T06:45:00Z",
          txHash: "0x8a4e91c7d32b4f6e01ab2c3d4e5f60718293a4b5c6d7e8f90123456789abcd01",
          blockNumber: 104210,
        },
        {
          id: "evt-102",
          eventType: "handover",
          actorName: "Malwa Herbal FPO",
          actorRole: "fpo",
          description: "Sealed in PUF-bound smart container; geofence corridor locked",
          location: "Indore Transit Hub, MP",
          timestamp: "2026-10-15T11:20:00Z",
          txHash: "0x8a4e91c7d32b4f6e01ab2c3d4e5f60718293a4b5c6d7e8f90123456789abcd02",
          blockNumber: 104388,
        },
        {
          id: "evt-103",
          eventType: "lab_tested",
          actorName: "AyurLab Analytical Center",
          actorRole: "lab",
          description: "NIR chemometrics, IRMS isotope ratios & API heavy-metal panel completed",
          location: "Pune, Maharashtra",
          timestamp: "2026-10-17T14:10:00Z",
          txHash: "0x8a4e91c7d32b4f6e01ab2c3d4e5f60718293a4b5c6d7e8f90123456789abcd03",
          blockNumber: 104612,
        },
        {
          id: "evt-104",
          eventType: "lab_certified",
          actorName: "HerbChain.sol Compliance Engine",
          actorRole: "lab",
          description: "API compliance passed — batch certified & dynamic QR tag issued",
          location: "On-Chain Automated Gate",
          timestamp: "2026-10-17T14:12:00Z",
          txHash: "0x8a4e91c7d32b4f6e01ab2c3d4e5f60718293a4b5c6d7e8f90123456789abcd04",
          blockNumber: 104614,
        },
      ],
      labReport: {
        id: "lab-001",
        labName: "AyurLab Certified Testing",
        testDate: "2026-10-17T14:10:00Z",
        overallGrade: "A+",
        qualityScore: 100,
        heavyMetals: { lead: 2.1, mercury: 0.12, arsenic: 0.4, cadmium: 0.08, withinLimits: true },
        microbialTest: { totalCount: 18500, ecoli: false, salmonella: false, passed: true },
        activePotency: { compound: "Withanolides", percentage: 2.4, expectedMin: 1.5, expectedMax: 3.5, withinRange: true },
        moistureContent: 6.2,
        isApproved: true,
      },
      sensorData: [],
    },
    dna: {
      marker: "its2",
      accession: "NCBI GenBank OR073679.1",
      declaredSpecies: "Withania somnifera",
      matchedCommonName: "Ashwagandha",
      matchedLatinName: "Withania somnifera",
      percentIdentity: 99.4,
      sequenceSha256: "f4c9a8d21e6b7f30c1a5e8d49207b6c3e1f4a8d2c5b7e09f1a2b3c4d5e6f7081",
    },
    puf: {
      deviceId: "ESP32-PUF-MP01",
      mcu: "ESP32-S3 + Internal SRAM PUF (Fuzzy Extractor, Ed25519)",
      totalPackets: 48,
      validSignatures: 48,
      fuzzyExtractorToleranceBits: 2,
      offlineCacheSynced: true,
      sensors: {
        soilNpk: "142 / 48 / 188 mg/kg",
        soilPh: 6.8,
        soilMoisture: 31,
        tempC: 23.4,
        humidityPct: 54,
        pressureHpa: 956.2,
        vibrationG: 0.14,
      },
    },
    logistics: {
      geofenceName: "Neemuch → Indore → Pune Authorized Corridor",
      breachCount: 0,
      enclosureSealed: true,
    },
    sampleAbsorbance: [
      0.181, 0.212, 0.249, 0.292, 0.261, 0.238, 0.312, 0.391, 0.443, 0.371,
      0.342, 0.422, 0.562, 0.678, 0.742, 0.659, 0.521, 0.448, 0.411, 0.359, 0.322,
    ],
    nirNote: "Closely matches reference Withania somnifera root centroid across 900–1700 nm.",
    isotopeReading: { d13C: -27.4, d15N: 3.1, d18O: 22.8 },
    isotopeRegionKey: "Neemuch, Madhya Pradesh",
    heavyMetalsPpm: { pb: 2.1, as: 0.4, cd: 0.08, hg: 0.12 },
    aflatoxinB1PpB: 1.2,
    microbialCfuPerG: 18500,
  }),
  buildBundle({
    outcome: "quarantined",
    outcomeHeadline: "Auto-Quarantined by Smart Contract — Safety & Tamper Breach",
    outcomeDetail:
      "Botanical identity matched Curcuma longa, but Lead (Pb) & Cadmium (Cd) exceeded Ayurvedic Pharmacopoeia of India limits AND a geofence enclosure breach was recorded in transit.",
    batch: {
      id: "demo-shz-002",
      batchId: "SHZ-TUR-2026-002",
      herbName: "Turmeric",
      herbVariety: "Curcuma longa (Erode Rhizome)",
      status: "quarantined",
      farmerName: "Kaveri Growers Collective (Demo)",
      farmerId: "FARM-TN-07",
      quantity: 250,
      unit: "kg",
      harvestDate: "2026-10-08T07:10:00Z",
      geoLocation: { lat: 11.341, lng: 77.7172, address: "Erode, Tamil Nadu" },
      qualityScore: 67,
      overallGrade: "C",
      blockchainTxHash: "0x3c91f0a2b4d6e8f1029384756abcdef0123456789abcdef0123456789abcd22",
      events: [
        {
          id: "evt-201",
          eventType: "genesis",
          actorName: "Kaveri Growers Collective",
          actorRole: "farmer",
          description: "Geo-tagged harvest registered with rbcL chloroplast SHA-256 hash",
          location: "Erode, TN",
          timestamp: "2026-10-08T07:30:00Z",
          txHash: "0x3c91f0a2b4d6e8f1029384756abcdef0123456789abcdef0123456789ab2201",
          blockNumber: 103902,
        },
        {
          id: "evt-202",
          eventType: "handover",
          actorName: "South Spice Logistics",
          actorRole: "fpo",
          description: "TAMPER ALERT: Container lid opened 38 km outside authorized geofence",
          location: "Salem Bypass (Unauthorized Stop)",
          timestamp: "2026-10-10T02:14:00Z",
          txHash: "0x3c91f0a2b4d6e8f1029384756abcdef0123456789abcdef0123456789ab2202",
          blockNumber: 104019,
        },
        {
          id: "evt-203",
          eventType: "lab_tested",
          actorName: "AyurLab Analytical Center",
          actorRole: "lab",
          description: "API failure: Pb 14.8 ppm (>10 ppm limit) & Cd 0.52 ppm (>0.3 ppm limit)",
          location: "Bengaluru, Karnataka",
          timestamp: "2026-10-12T10:40:00Z",
          txHash: "0x3c91f0a2b4d6e8f1029384756abcdef0123456789abcdef0123456789ab2203",
          blockNumber: 104155,
        },
      ],
      labReport: {
        id: "lab-002",
        labName: "AyurLab Certified Testing",
        testDate: "2026-10-12T10:40:00Z",
        overallGrade: "F",
        qualityScore: 67,
        heavyMetals: { lead: 14.8, mercury: 0.45, arsenic: 1.9, cadmium: 0.52, withinLimits: false },
        microbialTest: { totalCount: 84000, ecoli: false, salmonella: false, passed: true },
        activePotency: { compound: "Curcuminoids", percentage: 3.1, expectedMin: 2.5, expectedMax: 5.5, withinRange: true },
        moistureContent: 8.9,
        isApproved: false,
      },
      sensorData: [],
    },
    dna: {
      marker: "rbcl",
      accession: "NCBI GenBank MH069772.1",
      declaredSpecies: "Curcuma longa",
      matchedCommonName: "Turmeric",
      matchedLatinName: "Curcuma longa",
      percentIdentity: 98.2,
      sequenceSha256: "b7e2410c8d9f3a56b1c2d3e4f5061728394a5b6c7d8e9f0123456789abcde002",
    },
    puf: {
      deviceId: "ESP32-PUF-TN07",
      mcu: "ESP32-S3 + Internal SRAM PUF (Fuzzy Extractor, Ed25519)",
      totalPackets: 42,
      validSignatures: 39,
      fuzzyExtractorToleranceBits: 2,
      offlineCacheSynced: true,
      sensors: {
        soilNpk: "128 / 41 / 165 mg/kg",
        soilPh: 6.4,
        soilMoisture: 44,
        tempC: 34.8,
        humidityPct: 79,
        pressureHpa: 992.5,
        vibrationG: 2.6,
      },
    },
    logistics: {
      geofenceName: "Erode → Bengaluru Authorized Corridor",
      breachCount: 2,
      enclosureSealed: false,
      breachDetail: "Lid open event & MPU6050 shock spike (2.6g) detected outside geofence polygon.",
    },
    sampleAbsorbance: [
      0.225, 0.281, 0.348, 0.391, 0.352, 0.311, 0.342, 0.425, 0.491, 0.455,
      0.415, 0.478, 0.619, 0.728, 0.785, 0.702, 0.579, 0.499, 0.449, 0.402, 0.355,
    ],
    nirNote: "Minor peak shift near 1380–1500 nm consistent with elevated moisture/filler trace.",
    isotopeReading: { d13C: -27.9, d15N: 4.1, d18O: 20.6 },
    isotopeRegionKey: "Erode, Tamil Nadu",
    heavyMetalsPpm: { pb: 14.8, as: 1.9, cd: 0.52, hg: 0.45 },
    aflatoxinB1PpB: 3.8,
    microbialCfuPerG: 84000,
  }),
  buildBundle({
    outcome: "adulterated",
    outcomeHeadline: "Adulteration Alert — Species Substitution & Spectral Drift",
    outcomeDetail:
      "Declared as Tulsi (Ocimum tenuiflorum), but ITS2 DNA metabarcoding matched another species, NIR chemometrics flagged major spectral divergence, and IRMS isotope ratios fell outside the claimed Himalayan region.",
    batch: {
      id: "demo-shz-003",
      batchId: "SHZ-TUL-2026-003",
      herbName: "Tulsi",
      herbVariety: "Ocimum tenuiflorum (Rama Leaf)",
      status: "quarantined",
      farmerName: "Unverified Aggregator Lot (Demo)",
      farmerId: "AGG-UK-19",
      quantity: 90,
      unit: "kg",
      harvestDate: "2026-10-19T08:00:00Z",
      geoLocation: { lat: 29.9457, lng: 78.1642, address: "Haridwar, Uttarakhand" },
      qualityScore: 34,
      overallGrade: "F",
      blockchainTxHash: "0x7f12ab34cd56ef78901234567890abcdef1234567890abcdef1234567890ab03",
      events: [
        {
          id: "evt-301",
          eventType: "genesis",
          actorName: "Unverified Aggregator Lot",
          actorRole: "farmer",
          description: "Batch submitted claiming Haridwar origin Tulsi leaf",
          location: "Haridwar, UK",
          timestamp: "2026-10-19T08:15:00Z",
          txHash: "0x7f12ab34cd56ef78901234567890abcdef1234567890abcdef12345678903301",
          blockNumber: 104740,
        },
        {
          id: "evt-302",
          eventType: "lab_tested",
          actorName: "AyurLab Analytical Center",
          actorRole: "lab",
          description: "CRITICAL: ITS2 substitution + NIR spectral mismatch + IRMS terroir failure",
          location: "Dehradun, Uttarakhand",
          timestamp: "2026-10-21T16:05:00Z",
          txHash: "0x7f12ab34cd56ef78901234567890abcdef1234567890abcdef12345678903302",
          blockNumber: 104901,
        },
      ],
      labReport: {
        id: "lab-003",
        labName: "AyurLab Certified Testing",
        testDate: "2026-10-21T16:05:00Z",
        overallGrade: "F",
        qualityScore: 34,
        heavyMetals: { lead: 6.4, mercury: 0.25, arsenic: 1.1, cadmium: 0.19, withinLimits: true },
        microbialTest: { totalCount: 165000, ecoli: false, salmonella: false, passed: false },
        activePotency: { compound: "Eugenol", percentage: 0.4, expectedMin: 1.0, expectedMax: 2.5, withinRange: false },
        moistureContent: 11.4,
        isApproved: false,
      },
      sensorData: [],
    },
    dna: {
      marker: "its2",
      accession: "NCBI GenBank PZ365365.1 (ref)",
      declaredSpecies: "Ocimum tenuiflorum",
      matchedCommonName: "Brahmi",
      matchedLatinName: "Bacopa monnieri",
      percentIdentity: 94.8,
      sequenceSha256: "9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d03",
    },
    puf: {
      deviceId: "ESP32-PUF-UK19",
      mcu: "ESP32-S3 + Internal SRAM PUF (Fuzzy Extractor, Ed25519)",
      totalPackets: 36,
      validSignatures: 30,
      fuzzyExtractorToleranceBits: 2,
      offlineCacheSynced: false,
      sensors: {
        soilNpk: "94 / 22 / 118 mg/kg",
        soilPh: 7.4,
        soilMoisture: 52,
        tempC: 31.2,
        humidityPct: 83,
        pressureHpa: 978.0,
        vibrationG: 1.35,
      },
    },
    logistics: {
      geofenceName: "Haridwar → Dehradun Authorized Corridor",
      breachCount: 1,
      enclosureSealed: true,
      breachDetail: "Single route deviation outside registered transit corridor before lab drop-off.",
    },
    sampleAbsorbance: [
      0.26, 0.24, 0.29, 0.41, 0.49, 0.44, 0.31, 0.28, 0.35, 0.51,
      0.58, 0.53, 0.42, 0.47, 0.59, 0.68, 0.72, 0.61, 0.49, 0.44, 0.39,
    ],
    nirNote: "Strong divergence across 1020–1300 nm and 1460–1580 nm bands — inconsistent with authentic Tulsi.",
    isotopeReading: { d13C: -25.1, d15N: 5.8, d18O: 24.7 },
    isotopeRegionKey: "Haridwar, Uttarakhand",
    heavyMetalsPpm: { pb: 6.4, as: 1.1, cd: 0.19, hg: 0.25 },
    aflatoxinB1PpB: 6.9,
    microbialCfuPerG: 165000,
  }),
];

export const DEMO_TRANSACTIONS = DEMO_BATCH_BUNDLES.flatMap((bundle) =>
  bundle.batch.events.map((evt, idx) => ({
    txHash: evt.txHash,
    timestamp: evt.timestamp,
    method:
      evt.eventType === "genesis"
        ? "createBatch + anchorGenomicHash"
        : evt.eventType === "handover" && bundle.logistics.breachCount > 0
          ? "recordGeofenceBreach → BatchQuarantined"
          : evt.eventType === "lab_tested"
            ? bundle.compliance.evaluation.overallPass
              ? "recordComplianceCheck(pass=true)"
              : "recordComplianceCheck(pass=false) → BatchQuarantined"
            : evt.eventType === "lab_certified"
              ? `recordRiskScore(trust=${bundle.risk.fusedTrustScore})`
              : `recordEvent(${evt.eventType})`,
    fromAddress:
      idx === 0
        ? "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD38"
        : "0x2546BcD3c84621e976D8185a91A922aE77ECEc30",
    toAddress: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    status: bundle.outcome === "verified" ? "confirmed" : "quarantined",
    batchId: bundle.batch.batchId,
  })),
).sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));

export function findDemoBundle(batchIdOrId: string): DemoBatchBundle | null {
  const key = batchIdOrId.trim().toLowerCase();
  return (
    DEMO_BATCH_BUNDLES.find(
      (b) =>
        b.batch.batchId.toLowerCase() === key || b.batch.id.toLowerCase() === key,
    ) ?? null
  );
}
