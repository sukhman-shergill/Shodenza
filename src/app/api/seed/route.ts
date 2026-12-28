import { db } from "@/db/client";
import { herbSpecies, users } from "@/db/schema";
import { hashPassword } from "@/lib/password";
import { seedLimiter } from "@/lib/rate-limit";
import { sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// Starter DNA-barcode / isotope reference registry.
// ITS2 and rbcL sequences below are real GenBank records fetched live from
// NCBI (not fabricated) for the five species this prototype ships batches
// for. This is intentionally a small starter set — see IDF §4.4 / §4.3 for
// the barcoding methodology citations (Chen et al. 2010; CBOL Plant Working
// Group 2009) — and is meant to be replaced/expanded with the operator's own
// lab-verified GenBank/voucher-backed sequences over time. Isotope reference
// ranges are intentionally left null: δ13C/δ15N/δ18O provenance ranges are
// soil- and region-specific and must be established by the lab's own IRMS
// calibration samples for its actual growing regions — inventing plausible
// numbers here would be exactly the kind of fabricated data this rebuild
// exists to eliminate.
const SEED_HERB_SPECIES = [
  {
    commonName: "Turmeric",
    latinName: "Curcuma longa",
    its2Reference:
      "TTGAGTCTTTGAACGCAAGTTGTGCCCGAGGCCTTGTGGTCGAGGGCACGCCTGCTTGGGCGTCATGGCATCGTCGCTTTTGCTCCATGCTTTGTCGGCATTGAGCGCGGAAGTTGGCCCCGTGTGCCCTCTCGGGCACAGTCGGTCGAAGAGCGGGTAGTCGGTAATCGTCGAGCACGATGGACGTTGGTCGTCGCGAGCGAGAACTGAACGTCGTCCTCGTCGTTTTGGGATGAGCCCTCAAGAGACCCTGTGTGATTGATGATTGCGGAGCCACGCGAAAGCGCCGCGTCAATCATTTGCGTGCG",
    rbclReference:
      "TACAAATTGAATTATTATACTCCTGACTACGAAGTCAAAGATACTGATATCTTGGCAGCATTCCGAGTAACTCCTCAACCTGGAGTTCCACCCGAAGAAGCAGGGGCTGCGGTAGCTGCCGAATCTTCTACTGGTACATGGACAACTGTGTGGACTGATGGACTTACCAGTCTTGATCGTTACAAAGGGCGATGCTACCACATAGAGGCTGTTATTGGGGAGGATAATCAATATATTGCTTATGTAGCTTATCCTTTAGACCTTTTTGAAGAAGGTTCTGTTACTAACATGTTTACTTCCATTGTGGGTAATGTGTTTGGTTTCAAAGCCTTACGAGCTCTACGTTTGGAGGATCTGCGAATTCCCACTTCCTATTCCAAAACTTTCCAAGGCCCGCCTCACGGCATTCAGGTTGAAAGAGATAAGTTGAACAAGTATGGTCGTCCCCTATTGGGATGTACTATTAAACCAAAATTGGGATTATCTGCAAAAAACTACGGTAGAGCAGTTTATGAGTGTCTACGTGGTGGGCTTGATTTTACCAAAGATGATGAAAACGTGAACTCACAACCATTTATGCGTTGGAGAGACCGTTTCGTATTTTG",
    isotopeRangeD13C: null,
    isotopeRangeD15N: null,
    isotopeRangeD18O: null,
    sourceCitation:
      "NCBI GenBank PZ873266.1 (ITS2) & MH069772.1 (rbcL), retrieved via NCBI eutils",
  },
  {
    commonName: "Ashwagandha",
    latinName: "Withania somnifera",
    its2Reference:
      "CCGGGGGAGCCGCGCTGCCGGGGGGCTCCTGCGCCCCCTCCCGCGTCTCCCTCCCCGTCCCCGGCGCGCGCGCCCGCGTGCGCTCCGGGCGACTAACGAACCCCGGCGCGAAAAGCGCCAAGGAATACCCAACAAGACAGCCTGTCCCCCGCGCCCCGTCCGCGGAGCGCGCGGGGGAGCCTGCGCTTCTTTCGAAACAAAAAACGACTCTCGGCAACGGATATCTCGGCTCTCGCATCGATGAAGAACGTAGCGAAATGCGATACTTGGTGTGAATTGCAGAATCCCGTGAACCATCGAGTCTTTGAACGCAAGTTGCGCCCGAAGCCATTAGGCCGAGGGCACGCCTGCCTGGGCGTCACGCATCGCGTCGCCCCCCTCGCCCCGCTCCCGTGGAAACGGCAGCGGCGGCGTCGCGGGACGGATACTGGCCTCCCGTGCGCCTAGAGCTCGCGGCTGGCCTAAATGCGAGTCCACGTCGACGGACGTCGCGGCAAGTGGTGGTTGAAACTCAACTCTCGTGGTCCCGCGGGCGGTGCCC",
    rbclReference:
      "ATCGAGCGTGTTGTTGGAGAAAAAGATCAATTTATTGCTTATGTAGCTTACCCTTTAGACCTTTTTGAAGAAGGTTCCGTTACCAACATGTTTACTTCCATTGTAGGTAATGTATTTGGGTTTAAAGCCCTGCGCGCTCTACGTCTGGAAGATCTGCGAATTCCCACTGCTTATGTTAAAACTTTCCAAGGTCCGCCTCATGGGATCCAAGTTGAAAGAGATAAATTGAACAAGTATGGTCGTCCCCTGTTGGGATGTACTATTAAACCTAAATTGGGGTTATCTGCTAAAAACTACGGTAGAGCTGTTTATGAATGTCTTCGCGGTGGACTTGATTTTACCAAAGATGATGAGAACGTGAACTCACAACCATTTATGCGTTGGAGAGATCGTTTCGTCTTTGTG",
    isotopeRangeD13C: null,
    isotopeRangeD15N: null,
    isotopeRangeD18O: null,
    sourceCitation:
      "NCBI GenBank OR073679.1 (ITS2) & PV941843.1 (rbcL), retrieved via NCBI eutils",
  },
  {
    commonName: "Tulsi",
    latinName: "Ocimum tenuiflorum",
    its2Reference:
      "GTGTGAATTGCAGAATCCCGTGAACCATCGAGTCTTTGAACGCAAGTTGCGCCCGAAGCCATTAGGCCGAGGGCACGTCTGCCTGGGCGTCACGCATCGCGTCGCCCCCCTCCCCGCGCGCCGCGCTCGGGACGGGGGGCGGATGTTGGCCTCCCGTGCGCCCCGCCGCGCGGCCGGCCCAAACCCGATCCCCCGGCGACCCGCGTCGCGACAAGTGGTGGTTGAACGTCTCAATCTCGCGTCTCGTCGCTCGCGGGCCGTCCGCGCGGGCTCCGAAGAGGACCCAACGGCGCGGCCAAGCCGCCGCTCCCTCGACCGCGACCCCAGGTCAGGCGGGATCACCCGCTGAGTTTAAGCATATC",
    rbclReference:
      "TACAAATTGACTTATTATACTCCTGAATACGAAACCAAAGATACTGATATCTTGGCAGCATTCCGAGTAACTCCTCAACCTGGAGTTCCGCCTGAAGAAGCAGGGGCCGCGGTAGCTGCCGAATCTTCTACTGGTACATGGACAACTGTGTGGACCGATGGACTTACCAGCCTTGATCGTTACAAAGGGCGATGCTACAACATCGAGCCCGTTGTTGGAGAAAAAGATCAATATATCTGTTATGTAGCTTACCCTTTAGACCTTTTTGAAGAAGGTTCTGTTACTAACATGTTTACTTCCATTGTAGGAAATGTATTTGGATTCAAAGCCCTACGTGCTCTACGTCTGGAAGATCTGCGAATTCCTCCTGCTTATGTTAAAACTTTCCAAGGCCCGCCTCATGGGATCCAAGTTGAGAGAGATAAATTGAACAAGTACGGTCGTCCTCTGCTGGGATGTACTATTAAACCTAAATTGGGGTTATCTGCTAAAAACTATGGTAGAGCGGTTTATGAATGTCTTCGCGGTGGACTTGATTTTACCAAAGATGATGAGAACGTGAACTCCCAGCCATTTATGCGTTGGAGAGACCGCTTCTTATTTTG",
    isotopeRangeD13C: null,
    isotopeRangeD15N: null,
    isotopeRangeD18O: null,
    sourceCitation:
      "NCBI GenBank PZ365365.1 (ITS2) & MH069806.1 (rbcL), retrieved via NCBI eutils",
  },
  {
    commonName: "Brahmi",
    latinName: "Bacopa monnieri",
    its2Reference:
      "TCGAGTCTTTGACGCAAGTTGCGCCCAAAGCCGTTAGGCCGAGGGCACGTCTGCCTGGGCGTCACGCATCGCGTCGCCCCCAACCCAACCCTTGGAAAAAGGGCTTTGAGGTGTTTGGGGGCGGAGACTGACCTCCCGTGAGCGTTTAGCATGCGGTTGGTCGAAATTAGATCCCGCACTGGCGGAAGTCACGACTAGTGGTGGTTGAAAATTCAACGCGCATCCTGTCGTGCATCAATTTCGATCCAGTGTTCGGGCATCATCGTACGGAATAAGACCCAACGGCTCCTCTTCTAAAAATGGGGATGCCTTCGACCGCGACCCCAGGTCAGGCGGGACTACCCGCTGAGTTTAAGCATATCAATAAGCGGAGGAAAAGAAACTTACAAGGATTCCCCTAGTAACGGCGAGCGAACCGGGAATAGCCCAACTTGAGAATCGGGCGACTCTGTCGTTCGAATTGTAGTCTGGAGAAGCGTCAA",
    rbclReference:
      "GTGTTAAAGGAGTATAAATTGACTTATTATACTCCTGAATACGAAACCAAAGATACTGATATCTTGGCAGCATTCCGAGTAACTCCTCAGCCTGGAGTTCCGGCTGAAGAAGCAGGGGCCGCGGTAGCTGCCGAATCTTCTACCGGTACATGGACAACTGTGTGGACCGATGGACTTACCAGCCTTGATCGTTACAAAGGGCGATGCTACAACATCGAGCCCGTTCCTGGAGAACCAGATCAATATATCTGTTATGTAGCTTACCCTTTAGACCTTTTTGAAGAAGGTTCTGTTACTAACATGTTTACTTCCATTGTAGGAAATGTATTTGGATTCAAAGCCCTGCGTGCTCTACGTCTGGAAGATCTGCGAATTCCTCCTGCTTATATTAAAACTTTCCAGGGCCCACCTCACGGGATCCAAGTTGAGAGAGATAAATTGAACAAGTATGGTCGTCCCCTGCTGGGATGTACTATTAAACCGAAATTGGGGTTATCTGCTAAAAACTATGGTAGAGCAGTTTACGAATGTCTTCGTGGTGGACTTGATTTTACCAAAGATGATGAAAACGTGAACTCCCAGCCATTTATGCGTTGGAGAGATCGTTTCTTATTTTGTGCCGAAGCA",
    isotopeRangeD13C: null,
    isotopeRangeD15N: null,
    isotopeRangeD18O: null,
    sourceCitation:
      "NCBI GenBank PZ498071.1 (ITS2) & PV941852.1 (rbcL), retrieved via NCBI eutils",
  },
  {
    commonName: "Shatavari",
    latinName: "Asparagus racemosus",
    its2Reference:
      "CGAGTCTTTGACGCAAGTTGCGCCCGAGGCTATTTGGCCGAGGGCACGCCTGCCTGGGCGTCATGCCTCACATCGCTCGGTGCCCTCCGCCTCCCACGGCCATAGCATTGGGAAGCGGCGGCGCGGATGCGGAGATTGACCTCCCGTGCCTTGCGGCGCGGCGGGTTGAAATGATGGTCGCTGGTCGGGTCGGACACGGCGAATGGTGGACAAACTCAAAGGACGCTGAACGCTGTGTACTCGACCCTAAGCCAAAGCGGCGCTTGCAAGGAGCCCATGCCGACGGGCGCTCAAGAGCGCCCTCGGACCACGACCCCAGGTCAGGCGGGGCCACCCGCTGAGTTTAAGCATATCAATAAGCGGAGGAGAAGAAACTTACAAGGATTCCCCTAGTAACGGCGAGCGAACCGGGAATAGCCCAGCTTGGGAATCGGGCGGCCGCGCCACCCGAATTGTAGTCTGGAGAAGCGT",
    rbclReference:
      "ATGGACTTACCAGTCTTGATCGTTACAAAGGACGATGCTACCACATCGAGGCCGTTGTTGGGGAAGAAAATCAATTTATTGCTTATGTAGCTTATCCTTTAGACCTTTTTGAAGAAGGTTCTGTTACTAACATGTTTACTTCCATTGTGGGTAATGTATTTGGTTTCAAAGCCCTACGAGCTCTACGTTTGGAGGATCTGCGAATTCCCCCTGCTTATTCCAAAACTTTCCAAGGCCCGCCTCATGGTATCCAAGTTGAAAGAGATAAATTGAACAAGTATGGTCGTCCCCTATTGGGATGTACTATTAAACCAAAATTGGGATTATCCGCAAAAAACTACGGTAGAGCAGTTTATGAATGTCTACGCGGTGGGCTTGATTTTACCAAGGATGATGAAAACGTGAACTCACAA",
    isotopeRangeD13C: null,
    isotopeRangeD15N: null,
    isotopeRangeD18O: null,
    sourceCitation:
      "NCBI GenBank PX658227.1 (ITS2) & PV358598.1 (rbcL), retrieved via NCBI eutils",
  },
];

// Demo/seed accounts — matches demoCredentials in auth route
const DEMO_USERS = [
  {
    name: "Ramesh Patel",
    email: "ramesh@farm.in",
    password: "farmer123",
    role: "farmer" as const,
    walletAddress: "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD38",
    organization: "Patel Organic Farms",
    location: "Nagpur, Maharashtra",
  },
  {
    name: "Kerala Herbs FPO",
    email: "contact@keralafpo.org",
    password: "fpo12345",
    role: "fpo" as const,
    walletAddress: "0x8ba1f109551bD432803012645Ac136ddd64DBA72",
    organization: "Kerala Herbs FPO",
    location: "Kochi, Kerala",
  },
  {
    name: "Dr. Anjali Sharma",
    email: "anjali@ayurlab.in",
    password: "lab12345",
    role: "lab" as const,
    walletAddress: "0x2546BcD3c84621e976D8185a91A922aE77ECEc30",
    organization: "AyurLab Certified Testing",
    location: "Pune, Maharashtra",
  },
  {
    name: "VedaCure Pharma",
    email: "ops@vedacure.com",
    password: "mfr12345",
    role: "manufacturer" as const,
    walletAddress: "0xbDA5747bFD65F08deb54cb465EB87D40e51B197E",
    organization: "VedaCure Pharmaceuticals",
    location: "Mumbai, Maharashtra",
  },
  {
    name: "Priya Nair",
    email: "priya@email.com",
    password: "consumer1",
    role: "consumer" as const,
    organization: null,
    location: "Bangalore, Karnataka",
  },
  {
    name: "System Admin",
    email: "admin@shodenza.com",
    password: "admin123",
    role: "admin" as const,
    organization: "Shodenza",
    location: "Mumbai, Maharashtra",
  },
];

export async function POST(request: NextRequest) {
  // Rate limit seed calls
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "127.0.0.1";
  if (!seedLimiter.check(ip)) {
    return NextResponse.json(
      { error: "Seed endpoint rate limited. Try again later." },
      { status: 429 },
    );
  }

  if (!db) {
    return NextResponse.json(
      { error: "Database not configured — set DATABASE_URL" },
      { status: 503 },
    );
  }

  try {
    const results = [];

    for (const user of DEMO_USERS) {
      // Check if user already exists
      const existing = await db
        .select({ id: users.id })
        .from(users)
        .where(sql`${users.email} = ${user.email}`)
        .limit(1);

      if (existing.length > 0) {
        results.push({ email: user.email, status: "already exists" });
        continue;
      }

      const passwordHash = await hashPassword(user.password);

      await db.insert(users).values({
        name: user.name,
        email: user.email,
        passwordHash,
        role: user.role,
        walletAddress: user.walletAddress || null,
        organization: user.organization,
        location: user.location,
        isVerified: true,
      });

      results.push({ email: user.email, status: "created" });
    }

    const speciesResults = [];
    for (const species of SEED_HERB_SPECIES) {
      const existing = await db
        .select({ id: herbSpecies.id })
        .from(herbSpecies)
        .where(sql`${herbSpecies.latinName} = ${species.latinName}`)
        .limit(1);

      if (existing.length > 0) {
        speciesResults.push({ latinName: species.latinName, status: "already exists" });
        continue;
      }

      await db.insert(herbSpecies).values(species);
      speciesResults.push({ latinName: species.latinName, status: "created" });
    }

    return NextResponse.json({
      success: true,
      message: `Seeded ${
        results.filter((r) => r.status === "created").length
      } users, ${
        speciesResults.filter((r) => r.status === "created").length
      } reference species`,
      results,
      speciesResults,
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: "Failed to seed users", details: String(error) },
      { status: 500 },
    );
  }
}
