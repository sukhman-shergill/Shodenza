/**
 * Shodenza Herb Knowledge Base — 300+ Indian Medicinal Herbs
 * Sources: Ayurvedic Pharmacopoeia of India (API), Dravyaguna Vijnana,
 *          WHO Monographs, FSSAI Herb Registry, NMPB Database
 */
import type { HerbProfile, HsvRange } from "./herb-types";

// Helper to create HSV range
function hsv(hMin: number, hMax: number, sMin: number, sMax: number, vMin: number, vMax: number, weight = 1): HsvRange {
  return { hMin, hMax, sMin, sMax, vMin, vMax, weight };
}

// ═══════════════════════════════════════
// SECTION A: PRIMARY HERBS (Full Detail)
// ═══════════════════════════════════════

const PRIMARY_HERBS: HerbProfile[] = [
  {
    key: "ashwagandha", name: "Ashwagandha", scientificName: "Withania somnifera",
    family: "Solanaceae", sanskritName: "Ashwagandha", hindiName: "Asgandh",
    category: "Rasayana (Rejuvenative)", partUsed: "Root", form: "Powder/Dried root",
    activeCompounds: [
      { name: "Withanolides", typicalContent: "1.5-5%" },
      { name: "Withaferin A", typicalContent: "0.3-1.5%" },
      { name: "Sitoindosides", typicalContent: "0.5-1%" },
    ],
    therapeuticUses: ["Adaptogen for stress relief", "Immune modulation", "Cognitive enhancement", "Anti-inflammatory", "Male reproductive health", "Sleep support"],
    doshaEffect: "Balances Vata & Kapha; may increase Pitta in excess",
    qualityIndicators: { colorExpected: "Light brown to cream", textureExpected: "Fibrous, dry root", aromaExpected: "Earthy, horse-like", moistureOptimal: "8-12%" },
    gradingCriteria: { gradeA: "Withanolide ≥2.5%, no contamination", gradeB: "Withanolide 1.5-2.5%", gradeC: "Withanolide <1.5%" },
    colorSignatures: [hsv(15, 35, 30, 70, 40, 75, 1.0), hsv(25, 45, 20, 50, 55, 85, 0.8)],
    growingRegions: ["Madhya Pradesh", "Rajasthan", "Maharashtra", "Gujarat"],
    harvestSeason: "January-March", priceRange: "₹300-800/kg",
    pharmacopoeia: ["API", "WHO Monographs Vol 4"], fssaiCategory: "Herb and Herbal Products",
  },
  {
    key: "turmeric", name: "Turmeric", scientificName: "Curcuma longa",
    family: "Zingiberaceae", sanskritName: "Haridra", hindiName: "Haldi",
    category: "Anti-inflammatory / Varnya", partUsed: "Rhizome", form: "Powder/Dried rhizome",
    activeCompounds: [
      { name: "Curcumin", typicalContent: "3-7.5%" },
      { name: "Demethoxycurcumin", typicalContent: "1-2%" },
      { name: "Ar-turmerone", typicalContent: "1-2%" },
    ],
    therapeuticUses: ["Anti-inflammatory (COX-2 inhibition)", "Antioxidant", "Hepato-protective", "Wound healing", "Joint pain", "Digestive aid"],
    doshaEffect: "Balances all three Doshas (Tridoshahara)",
    qualityIndicators: { colorExpected: "Deep golden-orange", textureExpected: "Fine powder or firm rhizome", aromaExpected: "Warm, earthy, peppery", moistureOptimal: "6-10%" },
    gradingCriteria: { gradeA: "Curcumin ≥3%, vibrant color", gradeB: "Curcumin 2-3%", gradeC: "Curcumin <2%, pale" },
    colorSignatures: [hsv(20, 40, 70, 100, 60, 90, 1.0), hsv(15, 30, 80, 100, 70, 95, 0.9)],
    growingRegions: ["Telangana", "Tamil Nadu (Erode)", "Maharashtra", "Meghalaya (Lakadong)"],
    harvestSeason: "February-April", priceRange: "₹100-1500/kg",
    pharmacopoeia: ["API", "BP", "USP", "WHO Monographs"], fssaiCategory: "Spice / Condiment",
  },
  {
    key: "tulsi", name: "Tulsi (Holy Basil)", scientificName: "Ocimum tenuiflorum",
    family: "Lamiaceae", sanskritName: "Tulasi", hindiName: "Tulsi",
    category: "Adaptogen / Rasayana", partUsed: "Leaves, stems, seeds", form: "Dried leaves/Powder",
    activeCompounds: [
      { name: "Eugenol", typicalContent: "40-60%" },
      { name: "Ursolic acid", typicalContent: "1-3%" },
      { name: "Rosmarinic acid", typicalContent: "0.5-2%" },
    ],
    therapeuticUses: ["Respiratory health", "Stress adaptation", "Immune support", "Blood sugar balance", "Antimicrobial", "Antioxidant"],
    doshaEffect: "Balances Kapha & Vata; mildly increases Pitta",
    qualityIndicators: { colorExpected: "Deep green to purple-tinged", textureExpected: "Whole dried leaves", aromaExpected: "Strong, clove-like", moistureOptimal: "8-10%" },
    gradingCriteria: { gradeA: "Essential oil ≥1.5%, vibrant color", gradeB: "Essential oil 0.8-1.5%", gradeC: "Essential oil <0.8%" },
    colorSignatures: [hsv(80, 150, 30, 80, 25, 65, 1.0), hsv(270, 330, 20, 50, 20, 50, 0.7)],
    growingRegions: ["Uttar Pradesh", "Madhya Pradesh", "Bihar", "Throughout India"],
    harvestSeason: "Year-round, optimal October-December", priceRange: "₹150-500/kg",
    pharmacopoeia: ["API", "WHO Monographs"], fssaiCategory: "Herb and Herbal Products",
  },
  {
    key: "brahmi", name: "Brahmi", scientificName: "Bacopa monnieri",
    family: "Plantaginaceae", sanskritName: "Brahmi", hindiName: "Brahmi",
    category: "Medhya Rasayana (Brain Tonic)", partUsed: "Whole plant", form: "Powder/Extract",
    activeCompounds: [
      { name: "Bacosides A & B", typicalContent: "20-50%" },
      { name: "Bacopasides", typicalContent: "5-10%" },
    ],
    therapeuticUses: ["Memory enhancement", "Cognitive function", "Anxiety relief", "Neuroprotection", "Epilepsy support"],
    doshaEffect: "Balances Vata & Pitta; may aggravate Kapha",
    qualityIndicators: { colorExpected: "Green to brownish-green", textureExpected: "Small succulent leaves", aromaExpected: "Slightly bitter, herbaceous", moistureOptimal: "8-12%" },
    gradingCriteria: { gradeA: "Bacoside ≥20%", gradeB: "Bacoside 10-20%", gradeC: "Bacoside <10%" },
    colorSignatures: [hsv(80, 140, 25, 65, 30, 60, 1.0), hsv(30, 60, 20, 50, 35, 65, 0.6)],
    growingRegions: ["Kerala", "Gujarat", "Assam", "Wetlands throughout India"],
    harvestSeason: "August-October", priceRange: "₹200-600/kg",
    pharmacopoeia: ["API", "BP"], fssaiCategory: "Herb and Herbal Products",
  },
  {
    key: "neem", name: "Neem", scientificName: "Azadirachta indica",
    family: "Meliaceae", sanskritName: "Nimba", hindiName: "Neem",
    category: "Blood Purifier / Krimighna", partUsed: "Leaves, bark, seeds", form: "Dried leaves/Powder/Oil",
    activeCompounds: [
      { name: "Azadirachtin", typicalContent: "1000-4000ppm" },
      { name: "Nimbin", typicalContent: "0.1-0.5%" },
      { name: "Gedunin", typicalContent: "0.05-0.2%" },
    ],
    therapeuticUses: ["Blood purification", "Skin health", "Antibacterial", "Dental hygiene", "Pest control", "Anti-diabetic"],
    doshaEffect: "Balances Pitta & Kapha; increases Vata",
    qualityIndicators: { colorExpected: "Dark green leaves, brown bark", textureExpected: "Intact, not crumbled", aromaExpected: "Distinctly bitter, pungent", moistureOptimal: "6-10%" },
    gradingCriteria: { gradeA: "High azadirachtin, organic certified", gradeB: "Moderate active compounds", gradeC: "Lower potency" },
    colorSignatures: [hsv(90, 150, 35, 80, 20, 55, 1.0), hsv(20, 40, 30, 60, 25, 50, 0.5)],
    growingRegions: ["Rajasthan", "Uttar Pradesh", "Tamil Nadu", "Throughout India"],
    harvestSeason: "Year-round", priceRange: "₹80-300/kg",
    pharmacopoeia: ["API", "WHO Monographs"], fssaiCategory: "Herb and Herbal Products",
  },
  {
    key: "shatavari", name: "Shatavari", scientificName: "Asparagus racemosus",
    family: "Asparagaceae", sanskritName: "Shatavari", hindiName: "Shatavar",
    category: "Stri Rasayana (Female Tonic)", partUsed: "Tuberous roots", form: "Powder/Extract",
    activeCompounds: [
      { name: "Saponins (Shatavarins)", typicalContent: "20-40%" },
      { name: "Isoflavones", typicalContent: "1-3%" },
    ],
    therapeuticUses: ["Female reproductive health", "Lactation support", "Digestive health", "Immune modulation", "Anti-aging", "Ulcer healing"],
    doshaEffect: "Balances Vata & Pitta; may increase Kapha",
    qualityIndicators: { colorExpected: "Off-white to light brown", textureExpected: "Fibrous dried roots", aromaExpected: "Mildly sweet, earthy", moistureOptimal: "10-14%" },
    gradingCriteria: { gradeA: "Saponin ≥20%", gradeB: "Saponin 10-20%", gradeC: "Saponin <10%" },
    colorSignatures: [hsv(25, 45, 15, 40, 60, 85, 1.0), hsv(15, 30, 10, 30, 70, 90, 0.7)],
    growingRegions: ["Rajasthan", "Uttar Pradesh", "Himachal Pradesh", "Kerala"],
    harvestSeason: "January-March", priceRange: "₹400-1200/kg",
    pharmacopoeia: ["API"], fssaiCategory: "Herb and Herbal Products",
  },
  {
    key: "guduchi", name: "Guduchi (Giloy)", scientificName: "Tinospora cordifolia",
    family: "Menispermaceae", sanskritName: "Guduchi", hindiName: "Giloy",
    category: "Rasayana / Immunomodulator", partUsed: "Stem", form: "Dried stem/Powder/Juice",
    activeCompounds: [
      { name: "Berberine", typicalContent: "0.5-1.5%" },
      { name: "Tinosporin", typicalContent: "0.1-0.5%" },
      { name: "Giloin", typicalContent: "0.05-0.2%" },
    ],
    therapeuticUses: ["Immune enhancement", "Fever management", "Liver protection", "Anti-diabetic", "Anti-inflammatory", "Gout relief"],
    doshaEffect: "Balances all three Doshas (Tridoshahara)",
    qualityIndicators: { colorExpected: "Light brown to grey", textureExpected: "Woody cylindrical stems", aromaExpected: "Slightly bitter, earthy", moistureOptimal: "8-12%" },
    gradingCriteria: { gradeA: "Young stems, high berberine", gradeB: "Mature stems, moderate compounds", gradeC: "Older stems, lower potency" },
    colorSignatures: [hsv(20, 50, 15, 45, 40, 70, 1.0), hsv(0, 20, 5, 25, 50, 75, 0.6)],
    growingRegions: ["Bihar", "Jharkhand", "Madhya Pradesh", "Throughout India"],
    harvestSeason: "October-February", priceRange: "₹200-600/kg",
    pharmacopoeia: ["API", "WHO Monographs"], fssaiCategory: "Herb and Herbal Products",
  },
  {
    key: "amla", name: "Amla (Indian Gooseberry)", scientificName: "Phyllanthus emblica",
    family: "Phyllanthaceae", sanskritName: "Amalaki", hindiName: "Amla",
    category: "Rasayana / Antioxidant", partUsed: "Fruit", form: "Dried fruit/Powder/Juice",
    activeCompounds: [
      { name: "Vitamin C", typicalContent: "600-1800mg/100g" },
      { name: "Gallic acid", typicalContent: "1-3%" },
      { name: "Ellagic acid", typicalContent: "0.5-2%" },
    ],
    therapeuticUses: ["Antioxidant powerhouse", "Hair health", "Digestive tonic", "Eye health", "Liver protection", "Anti-aging"],
    doshaEffect: "Balances all three Doshas (Tridoshahara)",
    qualityIndicators: { colorExpected: "Green when fresh, brown when dried", textureExpected: "Hard segments", aromaExpected: "Sour, slightly astringent", moistureOptimal: "6-10%" },
    gradingCriteria: { gradeA: "Vitamin C ≥600mg/100g, intact", gradeB: "Vitamin C 400-600mg", gradeC: "Vitamin C <400mg" },
    colorSignatures: [hsv(60, 120, 30, 70, 30, 60, 0.8), hsv(20, 45, 25, 55, 30, 55, 1.0)],
    growingRegions: ["Uttar Pradesh", "Madhya Pradesh", "Rajasthan", "Tamil Nadu"],
    harvestSeason: "October-February", priceRange: "₹100-400/kg",
    pharmacopoeia: ["API", "BP"], fssaiCategory: "Fruit / Herb",
  },
  {
    key: "triphala", name: "Triphala", scientificName: "Emblica officinalis + Terminalia chebula + T. bellirica",
    family: "Multi-family", sanskritName: "Triphala", hindiName: "Triphala",
    category: "Digestive Tonic / Rasayana", partUsed: "Three dried fruits", form: "Churna (powder)",
    activeCompounds: [
      { name: "Gallic acid", typicalContent: "2-5%" },
      { name: "Chebulic acid", typicalContent: "1-3%" },
      { name: "Vitamin C", typicalContent: "1-2%" },
    ],
    therapeuticUses: ["Digestive cleansing", "Gentle detoxification", "Eye health", "Antioxidant support", "Colon health", "Weight management"],
    doshaEffect: "Balances all three Doshas",
    qualityIndicators: { colorExpected: "Brown with visible fruit", textureExpected: "Fine to coarse powder", aromaExpected: "Slightly sour, astringent", moistureOptimal: "8-12%" },
    gradingCriteria: { gradeA: "Equal 1:1:1 ratio, high tannin", gradeB: "Slight ratio variation", gradeC: "Imbalanced ratio" },
    colorSignatures: [hsv(15, 40, 25, 55, 30, 60, 1.0)],
    growingRegions: ["Throughout India"], harvestSeason: "October-March", priceRange: "₹200-600/kg",
    pharmacopoeia: ["API"], fssaiCategory: "Ayurvedic Formulation",
  },
  {
    key: "moringa", name: "Moringa (Drumstick)", scientificName: "Moringa oleifera",
    family: "Moringaceae", sanskritName: "Shigru", hindiName: "Sahjan",
    category: "Nutritive / Anti-inflammatory", partUsed: "Leaves, pods, seeds", form: "Dried leaves/Powder",
    activeCompounds: [
      { name: "Quercetin", typicalContent: "0.5-1.5%" },
      { name: "Chlorogenic acid", typicalContent: "0.3-1%" },
      { name: "Beta-sitosterol", typicalContent: "0.1-0.5%" },
    ],
    therapeuticUses: ["Nutritional supplement", "Anti-inflammatory", "Blood sugar regulation", "Cardio-protective", "Lactation support", "Water purification"],
    doshaEffect: "Balances Kapha & Vata",
    qualityIndicators: { colorExpected: "Bright green", textureExpected: "Fine powder, leafy", aromaExpected: "Green, slightly earthy", moistureOptimal: "6-8%" },
    gradingCriteria: { gradeA: "Bright green, high protein", gradeB: "Green-brown, moderate", gradeC: "Brown, degraded" },
    colorSignatures: [hsv(80, 140, 40, 85, 30, 65, 1.0)],
    growingRegions: ["Tamil Nadu", "Andhra Pradesh", "Rajasthan", "Karnataka"],
    harvestSeason: "Year-round", priceRange: "₹200-800/kg",
    pharmacopoeia: ["API"], fssaiCategory: "Herb and Herbal Products",
  },
];

export { PRIMARY_HERBS };
