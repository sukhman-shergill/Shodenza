// Real DNA metabarcoding pipeline (patent §2.2 layer 1 — "Molecular Identity
// Layer"): parses a real FASTA/raw sequence a lab submits (ITS2 nuclear
// ribosomal DNA or rbcL chloroplast marker, or a mini-barcode fragment for
// dried/processed material), hashes it, and scores its identity against a
// reference barcode registry using a real Needleman-Wunsch global alignment
// — not a heuristic or a random score.

import { createHash } from "crypto";

export type Marker = "its2" | "rbcl";

const VALID_BASES = new Set(["A", "C", "G", "T", "N"]);

export interface ParsedSequence {
  header: string | null;
  sequence: string;
}

/** Parse FASTA text, or accept a bare sequence with no header line. */
export function parseFasta(text: string): ParsedSequence[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  if (!trimmed.startsWith(">")) {
    return [{ header: null, sequence: normalizeSequence(trimmed) }];
  }

  const records: ParsedSequence[] = [];
  const lines = trimmed.split(/\r?\n/);
  let header: string | null = null;
  let buffer: string[] = [];

  const flush = () => {
    if (header !== null || buffer.length) {
      records.push({ header, sequence: normalizeSequence(buffer.join("")) });
    }
  };

  for (const line of lines) {
    if (line.startsWith(">")) {
      flush();
      header = line.slice(1).trim();
      buffer = [];
    } else {
      buffer.push(line.trim());
    }
  }
  flush();

  return records;
}

function normalizeSequence(raw: string): string {
  return raw.toUpperCase().replace(/[^ACGTN]/g, "");
}

export function validateSequence(sequence: string): {
  valid: boolean;
  reason?: string;
} {
  if (sequence.length < 50) {
    return {
      valid: false,
      reason:
        "Sequence too short (<50bp) — below the minimum usable length for ITS2/rbcL mini-barcode alignment.",
    };
  }
  for (const base of sequence) {
    if (!VALID_BASES.has(base)) {
      return { valid: false, reason: `Invalid base character: ${base}` };
    }
  }
  return { valid: true };
}

export function sha256Hex(sequence: string): string {
  return createHash("sha256").update(sequence, "utf-8").digest("hex");
}

// ─── Needleman-Wunsch global alignment ───
// Standard dynamic-programming global alignment (Needleman & Wunsch, 1970).
// O(n*m) time/space — fine for ITS2 (~300-350bp) / rbcL mini-barcodes (~100-600bp).
const MATCH = 2;
const MISMATCH = -1;
const GAP = -2;

export interface AlignmentResult {
  score: number;
  percentIdentity: number;
  alignedLength: number;
}

export function globalAlign(a: string, b: string): AlignmentResult {
  // Guard against pathological input sizes (quadratic memory).
  const MAX_LEN = 5000;
  const seqA = a.slice(0, MAX_LEN);
  const seqB = b.slice(0, MAX_LEN);
  const rows = seqA.length + 1;
  const cols = seqB.length + 1;

  const dp: Int32Array[] = new Array(rows);
  for (let i = 0; i < rows; i++) dp[i] = new Int32Array(cols);

  for (let i = 0; i < rows; i++) dp[i][0] = i * GAP;
  for (let j = 0; j < cols; j++) dp[0][j] = j * GAP;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const diag =
        dp[i - 1][j - 1] +
        (seqA[i - 1] === seqB[j - 1] ? MATCH : MISMATCH);
      const up = dp[i - 1][j] + GAP;
      const left = dp[i][j - 1] + GAP;
      dp[i][j] = Math.max(diag, up, left);
    }
  }

  // Traceback to count matches over the aligned length.
  let i = seqA.length;
  let j = seqB.length;
  let matches = 0;
  let alignedLength = 0;

  while (i > 0 && j > 0) {
    const current = dp[i][j];
    const diagScore =
      dp[i - 1][j - 1] + (seqA[i - 1] === seqB[j - 1] ? MATCH : MISMATCH);
    if (current === diagScore) {
      if (seqA[i - 1] === seqB[j - 1]) matches++;
      i--;
      j--;
    } else if (current === dp[i - 1][j] + GAP) {
      i--;
    } else {
      j--;
    }
    alignedLength++;
  }
  alignedLength += i + j; // remaining leading gaps

  const percentIdentity = alignedLength > 0 ? (matches / alignedLength) * 100 : 0;

  return {
    score: dp[seqA.length][seqB.length],
    percentIdentity: Math.round(percentIdentity * 100) / 100,
    alignedLength,
  };
}

export interface SpeciesReference {
  id: string;
  commonName: string;
  latinName: string;
  its2Reference: string | null;
  rbclReference: string | null;
}

export interface SpeciesMatch {
  speciesId: string;
  commonName: string;
  latinName: string;
  percentIdentity: number;
  alignmentScore: number;
}

/** Align a query sequence against every reference with a sequence for the given marker, return the best match. */
export function matchAgainstReferences(
  querySequence: string,
  marker: Marker,
  references: SpeciesReference[],
): SpeciesMatch | null {
  let best: SpeciesMatch | null = null;

  for (const ref of references) {
    const refSeq = marker === "its2" ? ref.its2Reference : ref.rbclReference;
    if (!refSeq) continue;

    const result = globalAlign(querySequence, refSeq);
    if (!best || result.percentIdentity > best.percentIdentity) {
      best = {
        speciesId: ref.id,
        commonName: ref.commonName,
        latinName: ref.latinName,
        percentIdentity: result.percentIdentity,
        alignmentScore: result.score,
      };
    }
  }

  return best;
}

/** DNA-evidence score (0-100) feeding the multi-modal risk-fusion engine. */
export function dnaEvidenceScore(match: SpeciesMatch | null): number {
  if (!match) return 0;
  // >=97% identity is the conventional species-level barcode threshold used
  // in the DNA barcoding literature cited in the IDF (Chen et al. 2010).
  if (match.percentIdentity >= 97) return 100;
  if (match.percentIdentity <= 80) return 0;
  return Math.round(((match.percentIdentity - 80) / 17) * 100);
}
