/** Core types for Shodenza Herb Knowledge Base */

export interface HsvRange {
  hMin: number; hMax: number;
  sMin: number; sMax: number;
  vMin: number; vMax: number;
  weight: number;
}

export interface HerbProfile {
  key: string;
  name: string;
  scientificName: string;
  family: string;
  sanskritName: string;
  hindiName: string;
  category: string;
  partUsed: string;
  form: string;
  activeCompounds: { name: string; typicalContent: string }[];
  therapeuticUses: string[];
  doshaEffect: string;
  qualityIndicators: {
    colorExpected: string;
    textureExpected: string;
    aromaExpected: string;
    moistureOptimal: string;
  };
  gradingCriteria: { gradeA: string; gradeB: string; gradeC: string };
  colorSignatures: HsvRange[];
  growingRegions: string[];
  harvestSeason: string;
  priceRange: string;
  pharmacopoeia: string[];
  fssaiCategory: string;
}

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface AIResponse {
  content: string;
  intent: string;
  confidence: number;
  sources: string[];
  relatedHerbs?: string[];
}

export interface VisionReport {
  isHerb: boolean;
  rejectionReason?: string;
  herb: {
    key: string; name: string; scientificName: string;
    family: string; category: string; partUsed: string;
  } | null;
  confidence: number;
  quality: {
    overall: number; color: number; texture: number;
    freshness: number; contamination: number; grade: string;
  };
  allCandidates: { key: string; name: string; score: number }[];
  pixelFeatures: Record<string, number>;
  /** Real SHA-256 digest of the analyzed image bytes — a content-addressable proof of exactly what was scanned. Not a blockchain transaction (no on-chain anchor happens without a batch context). */
  imageHashSha256?: string;
  timestamp: string;
}
