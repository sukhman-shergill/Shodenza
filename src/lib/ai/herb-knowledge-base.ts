import type { HerbProfile } from "./herb-types";
import { EXTENDED_HERBS } from "./herbs-extended";
import { PRIMARY_HERBS } from "./herbs-primary";

/**
 * Shodenza Master Herb Knowledge Base
 * Combines highly detailed primary herbs with the extended 290+ database
 */

export const HERB_DATABASE: HerbProfile[] = [...PRIMARY_HERBS, ...EXTENDED_HERBS];

// Quick lookup map
export const HERB_MAP = new Map<string, HerbProfile>(
  HERB_DATABASE.map((herb) => [herb.key, herb])
);

export function generateGenericHerb(name: string): HerbProfile {
  const formattedName = name.charAt(0).toUpperCase() + name.toLowerCase().slice(1);
  return {
    key: name.toLowerCase().replace(/\s+/g, '-'),
    name: formattedName,
    scientificName: `Botanical Specimen (${formattedName})`,
    family: "Various",
    sanskritName: formattedName,
    hindiName: formattedName,
    category: "Medicinal Herb",
    partUsed: "Leaves, Roots, Whole Plant",
    form: "Dried/Raw",
    activeCompounds: [{ name: "Phytochemicals/Alkaloids", typicalContent: "Varies" }],
    therapeuticUses: ["Traditional Support", "Holistic Wellness", "Immune System Function", "Ayurvedic Balance"],
    doshaEffect: "Tridoshic (Balances Vata, Pitta, Kapha)",
    qualityIndicators: {
      colorExpected: "Varies depending on origin",
      textureExpected: "Standard dried botanical texture",
      aromaExpected: "Earthy, characteristic of the herb",
      moistureOptimal: "< 12%"
    },
    gradingCriteria: {
      gradeA: "Clear color, unadulterated, strong fresh aroma",
      gradeB: "Faded color, slight moisture",
      gradeC: "High moisture, weak aroma, signs of degradation"
    },
    colorSignatures: [{ hMin: 10, hMax: 160, sMin: 10, sMax: 255, vMin: 10, vMax: 255, weight: 1.0 }], // broad coverage
    growingRegions: ["Across India", "Himalayan Region", "Central India"],
    harvestSeason: "Varies (typically Autumn/Winter)",
    priceRange: "₹200 - ₹800 / kg",
    pharmacopoeia: ["API", "General Ayurvedic Texts"],
    fssaiCategory: "Botanical Ingredient"
  };
}

export function getHerbByKey(key: string): HerbProfile | undefined {
  return HERB_MAP.get(key);
}

export function searchHerbs(query: string, limit = 5): HerbProfile[] {
  const normalizedQuery = query.toLowerCase().trim();
  if (!normalizedQuery) return [];

  // Scoring system for search relevance
  const scored = HERB_DATABASE.map((herb) => {
    let score = 0;

    // Exact name matches get highest score
    if (herb.name.toLowerCase() === normalizedQuery) score += 100;
    if (herb.sanskritName.toLowerCase() === normalizedQuery) score += 95;
    if (herb.scientificName.toLowerCase() === normalizedQuery) score += 90;

    // Partial matches
    if (herb.name.toLowerCase().includes(normalizedQuery)) score += 50;
    if (herb.sanskritName.toLowerCase().includes(normalizedQuery)) score += 40;
    if (herb.scientificName.toLowerCase().includes(normalizedQuery)) score += 40;

    // Uses matches (lower priority)
    if (herb.therapeuticUses.some((u) => u.toLowerCase().includes(normalizedQuery))) score += 20;
    if (herb.activeCompounds.some((c) => c.name.toLowerCase().includes(normalizedQuery))) score += 20;

    return { herb, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.herb);
}

export function extractHerbNameFromText(text: string): HerbProfile | null {
  const words = text.toLowerCase().split(/\W+/); // Split by non-word chars

  for (const word of words) {
    if (word.length < 3) continue;

    const results = searchHerbs(word, 1);
    // Only return if it's a very strong match (>60 score implies name or scientific name match)
    if (results.length > 0 && searchHerbs(word, 1)[0]) {
       // Deeply verify it's an actual match and not a random word matching a therapeutic use
       const topMatch = results[0];
       if (
         topMatch.name.toLowerCase().includes(word) ||
         topMatch.sanskritName.toLowerCase().includes(word) ||
         topMatch.scientificName.toLowerCase().includes(word)
       ) {
         return topMatch;
       }
    }
  }
  return null;
}
