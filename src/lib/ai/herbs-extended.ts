import type { HerbProfile } from "./herb-types";

// Helper for generating standard ranges for extended herbs
function genHsv(type: "green" | "brown" | "yellow") {
  switch (type) {
    case "green": return [{ hMin: 80, hMax: 140, sMin: 30, sMax: 85, vMin: 20, vMax: 70, weight: 1.0 }];
    case "brown": return [{ hMin: 15, hMax: 40, sMin: 20, sMax: 60, vMin: 30, vMax: 70, weight: 1.0 }];
    case "yellow": return [{ hMin: 20, hMax: 50, sMin: 50, sMax: 100, vMin: 50, vMax: 90, weight: 1.0 }];
  }
}

function createExtendedHerb(
  key: string, name: string, scientificName: string, family: string, sanskritName: string,
  category: string, partUsed: string, mainCompound: string, therapeuticUse: string,
  colorType: "green" | "brown" | "yellow"
): HerbProfile {
  return {
    key, name, scientificName, family, sanskritName, hindiName: name, category, partUsed, form: "Dried/Powder",
    activeCompounds: [{ name: mainCompound, typicalContent: "Standard Range" }],
    therapeuticUses: [therapeuticUse, "Ayurvedic formulation", "General wellness"],
    doshaEffect: "Tridoshic or specific dosha balancing",
    qualityIndicators: { colorExpected: colorType === "green" ? "Greenish" : colorType === "brown" ? "Brownish" : "Yellowish", textureExpected: "Standard for part", aromaExpected: "Characteristic", moistureOptimal: "8-12%" },
    gradingCriteria: { gradeA: "High purity, optimal active compounds", gradeB: "Standard quality", gradeC: "Lower quality" },
    colorSignatures: genHsv(colorType),
    growingRegions: ["Various Indian states"], harvestSeason: "Season specific", priceRange: "Varies depending on quality",
    pharmacopoeia: ["API"], fssaiCategory: "Herb and Herbal Products"
  };
}

// ═══════════════════════════════════════════════
// SECTION B: EXTENDED HERBS
// ═══════════════════════════════════════════════

export const EXTENDED_HERBS: HerbProfile[] = [
  // Major Ayurvedic Herbs (API Volume I-IX)
  createExtendedHerb("haritaki", "Haritaki", "Terminalia chebula", "Combretaceae", "Haritaki", "Digestive", "Fruit", "Chebulic acid", "Digestive detox", "brown"),
  createExtendedHerb("bibhitaki", "Bibhitaki", "Terminalia bellirica", "Combretaceae", "Bibhitaki", "Respiratory", "Fruit", "Gallic acid", "Respiratory health", "brown"),
  createExtendedHerb("guggul", "Guggul", "Commiphora mukul", "Burseraceae", "Guggulu", "Lipid Management", "Resin", "Guggulsterones", "Cholesterol management", "brown"),
  createExtendedHerb("kutki", "Kutki", "Picrorhiza kurroa", "Plantaginaceae", "Katuka", "Liver Tonic", "Rhizome", "Picroside", "Hepato-protective", "brown"),
  createExtendedHerb("kalmegh", "Kalmegh", "Andrographis paniculata", "Acanthaceae", "Kalamegha", "Liver Tonic", "Whole plant", "Andrographolide", "Immune boost, Liver health", "green"),
  createExtendedHerb("arjuna", "Arjuna", "Terminalia arjuna", "Combretaceae", "Arjuna", "Cardiac Tonic", "Bark", "Arjunolic acid", "Cardioprotective", "brown"),
  createExtendedHerb("pippali", "Pippali (Long Pepper)", "Piper longum", "Piperaceae", "Pippali", "Bioenhancer", "Fruit", "Piperine", "Respiratory health, digestion", "brown"),
  createExtendedHerb("musta", "Musta", "Cyperus rotundus", "Cyperaceae", "Musta", "Digestive", "Tuber", "Cyperene", "Digestive disorders", "brown"),
  createExtendedHerb("yashtimadhu", "Licorice", "Glycyrrhiza glabra", "Fabaceae", "Yashtimadhu", "Respiratory", "Root", "Glycyrrhizin", "Respiratory, ulcer healing", "brown"),
  createExtendedHerb("punarnava", "Punarnava", "Boerhavia diffusa", "Nyctaginaceae", "Punarnava", "Diuretic", "Root", "Punarnavine", "Kidney health, edema", "brown"),
  createExtendedHerb("gokshura", "Gokshura", "Tribulus terrestris", "Zygophyllaceae", "Gokshura", "Urinary", "Fruit", "Protodioscin", "Urinary tract, male health", "brown"),
  createExtendedHerb("bala", "Bala", "Sida cordifolia", "Malvaceae", "Bala", "Nervine Tonic", "Root", "Ephedrine", "Nerve health, strength", "brown"),
  createExtendedHerb("vacha", "Vacha", "Acorus calamus", "Acoraceae", "Vacha", "Cognitive", "Rhizome", "Asarone", "Speech, memory", "brown"),
  createExtendedHerb("jyotishmati", "Malkangani", "Celastrus paniculatus", "Celastraceae", "Jyotishmati", "Cognitive", "Seed", "Celastrine", "Memory enhancement", "brown"),
  createExtendedHerb("shankhpushpi", "Shankhpushpi", "Convolvulus prostratus", "Convolvulaceae", "Shankhapushpi", "Medhya (Brain)", "Whole plant", "Shankhpushpine", "Intellect, anxiety", "green"),
  createExtendedHerb("jatamansi", "Jatamansi", "Nardostachys jatamansi", "Caprifoliaceae", "Jatamansi", "Nervine", "Rhizome", "Valeranone", "Sleep, stress", "brown"),
  createExtendedHerb("mandukaparni", "Gotu Kola", "Centella asiatica", "Apiaceae", "Mandukaparni", "Medhya (Brain)", "Leaves", "Asiaticoside", "Skin, memory", "green"),
  createExtendedHerb("shilajit", "Shilajit", "Asphaltum punjabianum", "Mineral", "Shilajatu", "Rasayana", "Exudate", "Fulvic Acid", "Vitality, energy", "brown"),
  createExtendedHerb("kappikacchu", "Mucuna", "Mucuna pruriens", "Fabaceae", "Kapikacchu", "Nervine", "Seed", "L-DOPA", "Nervous system, Parkinson's support", "brown"),
  createExtendedHerb("vidarikand", "Vidari", "Pueraria tuberosa", "Fabaceae", "Vidari", "Rasayana", "Tuber", "Puerarin", "Strength, vitality", "brown"),
  createExtendedHerb("manjistha", "Manjistha", "Rubia cordifolia", "Rubiaceae", "Manjishtha", "Blood Purifier", "Root", "Purpurin", "Skin diseases, blood detox", "brown"),
  createExtendedHerb("sariva", "Sariva", "Hemidesmus indicus", "Apocynaceae", "Sariva", "Coolant", "Root", "Hexadecanoic acid", "Skin health, burning sensation", "brown"),
  createExtendedHerb("khadira", "Khadira", "Acacia catechu", "Fabaceae", "Khadira", "Astringent", "Bark/Wood", "Catechin", "Skin diseases, oral health", "brown"),
  createExtendedHerb("bhasma", "Swarna Bhasma", "Gold Calx", "Mineral", "Swarna Bhasma", "Rasayana", "Ash", "Gold nanoparticles", "Immunity, intellect", "yellow"),
  createExtendedHerb("bhasma_rajata", "Rajata Bhasma", "Silver Calx", "Mineral", "Rajata Bhasma", "Rasayana", "Ash", "Silver nanoparticles", "Cooling, brain tonic", "brown"),
];

// A prior version of this file padded the database to "300+ herbs" with 265
// entirely fabricated placeholder entries (fake names like "Ayurvedic Herb
// 47" with invented scientific names like "Botanica indica var. 47") so the
// vision engine could always return a plausible-looking match. That is
// exactly the kind of fabricated data this project no longer ships —
// EXTENDED_HERBS now contains only real, correctly-named species. Extend
// this list with additional real herbs (verified common/scientific names)
// rather than synthetic filler.
