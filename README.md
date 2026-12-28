# Shodenza

**An Integrated Multi-Modal Authentication & Blockchain-Based Traceability System for Ayurvedic Herbal Products**

> **Filed Patent Prototype** — *Incorporating DNA metabarcoding, PUF-bound IoT sensors, portable NIR spectroscopy, stable isotope provenance, and Ayurvedic Pharmacopoeia of India (API)-compliant smart contracts.*

---

## Co-Inventors (CEC-CGC, Landran, Mohali, Punjab)

| Co-Inventor | Affiliation |
|---|---|
| **Sumit Goswami** | Dept. of CSE, CEC-CGC, Landran |
| **Sukhman Singh** | Dept. of CSE, CEC-CGC, Landran |
| **Swagita Parida** | Dept. of CSE, CEC-CGC, Landran |
| **Sunpreet Singh** | Dept. of CSE, CEC-CGC, Landran |

*(Origin: Smart India Hackathon — Ministry of AYUSH / National Medicinal Plants Board botanical traceability research.)*

---

## 6-Layer Cyber-Physical Architecture

```mermaid
flowchart TD
    L1["01. Harvest & Genesis Layer — Geo-tagged Collection + ITS2/rbcL DNA SHA-256 Hash"]
    L2["02. PUF-Secured Sensing Layer — ESP32 + NPK/pH/DHT22/BMP280/MPU6050 + SRAM PUF Fuzzy Extractor"]
    L3["03. Smart Transport & Anti-Tamper — GPS Geofence Corridor + Enclosure Breach Detection"]
    L4["04. Spectroscopic & QA Layer — Portable NIR Chemometrics + IRMS Isotopes (d13C, d15N, d18O) + Lab Panel"]
    L5["05. Decentralized Execution — HerbChain.sol (API Limits + Auto-Quarantine) + Multi-Modal Risk Fusion"]
    L6["06. Consumer Verification — Dynamic Cryptographic QR + 6-Layer Scientific Dashboard"]
    L1 --> L2 --> L3 --> L4 --> L5 --> L6
```

### Ayurvedic Pharmacopoeia of India (API) Smart-Contract Thresholds
Enforced deterministically in both `src/lib/science/pharmacopoeia.ts` and `contracts/HerbChain.sol` (automatically sets `BatchStatus.Quarantined` & emits `BatchQuarantined` on violation):

| Parameter | API Limit |
|---|---|
| Lead (`Pb`) | `≤ 10 ppm` |
| Arsenic (`As`) | `≤ 3 ppm` |
| Cadmium (`Cd`) | `≤ 0.3 ppm` |
| Mercury (`Hg`) | `≤ 1 ppm` |
| Aflatoxin `B1` | `≤ 5 ppb` |
| Total Microbial Count | `≤ 100,000 CFU/g` |

---

## What Works Immediately (Zero-Setup Prototype Demo + Full Live Mode)

- **Instant Interactive Demo Mode (no DB/chain required):** Open `/verify` or `/explorer` right after `npm run dev` to inspect 3 showcase batches whose scores are computed live via `src/lib/science/*` (clearly badged `Interactive Prototype Demo`):
  - **`SHZ-ASH-2026-001`** *(Ashwagandha, Neemuch MP)* — Verified Authentic across all 6 layers
  - **`SHZ-TUR-2026-002`** *(Turmeric, Erode TN)* — Auto-Quarantined (API `Pb`/`Cd` violation + geofence tamper breach)
  - **`SHZ-TUL-2026-003`** *(Tulsi, Haridwar UK)* — Adulteration Alert (DNA species substitution + NIR spectral drift + isotope terroir mismatch)
- **Live NIR & Stable Isotope Lab Console:** `/dashboard/lab/spectroscopy` calls real `/api/nir` (SNV + Savitzky-Golay 1st derivative + Spectral Angle Mapper) and `/api/isotope` (RMS z-score terroir check) with interactive Recharts curves.
- **Full Live Mode (Neon Postgres + Hardhat EVM):** Set `.env.local`, push Drizzle migrations, deploy `HerbChain.sol`, seed real NCBI GenBank `ITS2`/`rbcL` reference sequences, and run `scripts/device-client.ts` to enroll & submit Ed25519 PUF-signed telemetry!

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Motion, Recharts, `qrcode`
- **Backend & DB:** Next.js API Routes, Drizzle ORM, Neon Serverless PostgreSQL, PBKDF2 + HMAC sessions
- **Blockchain:** Solidity `0.8.28` (`contracts/HerbChain.sol`), Hardhat, `viem`, Hyperledger Fabric chaincode (`fabric-chaincode/`)
- **Scientific Modules (`src/lib/science/`):**
  - `dna-metabarcoding.ts` — FASTA parser, SHA-256, Needleman-Wunsch global alignment
  - `fuzzy-extractor.ts` — code-offset repetition fuzzy extractor + Ed25519 signing/verification
  - `geofence.ts` — haversine & ray-casting point-in-polygon breach detection
  - `chemometrics.ts` — SNV, Savitzky-Golay 1st derivative, Spectral Angle Mapper
  - `isotope.ts` — `δ¹³C` / `δ¹⁵N` / `δ¹⁸O` RMS z-score geographic matching
  - `pharmacopoeia.ts` — API statutory compliance checker
  - `risk-fusion.ts` — explainable weighted multi-modal risk fusion (`0–100`)

---

## Quick Start

```bash
npm install
npm run dev
```

Visit:
- `/` — Landing overview
- `/verify?batch=SHZ-ASH-2026-001` — 6-layer Scientific Verification Portal + dynamic QR
- `/explorer` — Blockchain Ledger Explorer (live RPC or clearly-badged prototype ledger)
- `/dashboard/lab/spectroscopy` — NIR Chemometrics & Stable Isotope Lab Console
- `/technology` — 6-Layer Patent Architecture, API Limits & Prior-Art Matrix
- `/about` — Co-Inventors & Project Milestones

### Optional: Full Live DB + Local Hardhat Chain

```bash
cp .env.example .env.local   # fill DATABASE_URL and session secret
npm run db:generate && npm run db:migrate
npx hardhat node             # Terminal 1
npm run chain:deploy         # Terminal 2
curl -X POST http://localhost:3000/api/seed
```

### Verification Commands

```bash
npx tsc --noEmit
npm run chain:compile
npm run build
```

---

## License

MIT — © 2026 Shodenza Co-Inventors (Sumit Goswami, Sukhman Singh, Swagita Parida, Sunpreet Singh).
