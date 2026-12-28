import {
  Color,
  PDFDocument,
  PDFFont,
  PDFPage,
  StandardFonts,
  degrees,
  rgb,
} from "pdf-lib";

// ═══════════════════════════════════════════════════════════════════════════
// ULTRA-PREMIUM PDF GENERATION — Shodenza Letterhead v3
//
// Features:
//  - Ornate double border with gold accent line
//  - Multi-page support with automatic page breaks
//  - Proper data tables with alternating row colors
//  - Certificate-style headers
//  - Brand watermark with rotation
//  - Corner flourish decorations
//  - Signature blocks with verification stamps
//  - Section dividers with decorative elements
//  - Premium typography and spacing
// ═══════════════════════════════════════════════════════════════════════════

// ─── Shodenza Brand Colors (Extended Palette) ───
export const BRAND = {
  emerald: rgb(0.04, 0.52, 0.38),
  emeraldDark: rgb(0.01, 0.32, 0.22),
  emeraldDeep: rgb(0.005, 0.18, 0.12),
  gold: rgb(0.85, 0.65, 0.15),
  goldLight: rgb(0.95, 0.82, 0.38),
  goldMuted: rgb(0.88, 0.78, 0.55),
  dark: rgb(0.1, 0.1, 0.1),
  charcoal: rgb(0.2, 0.2, 0.2),
  muted: rgb(0.4, 0.4, 0.4),
  lightMuted: rgb(0.6, 0.6, 0.6),
  white: rgb(1, 1, 1),
  offWhite: rgb(0.99, 0.985, 0.97), // Parchment feel
  lightBg: rgb(0.97, 0.98, 0.97),
  tableRowAlt: rgb(0.97, 0.985, 0.975),
  tableRowNormal: rgb(1, 1, 1),
  tableHeaderBg: rgb(0.01, 0.32, 0.22),
  borderGray: rgb(0.85, 0.85, 0.85),
  borderLight: rgb(0.9, 0.92, 0.9),
  red: rgb(0.8, 0.15, 0.15),
  redBg: rgb(1, 0.94, 0.94),
  greenBg: rgb(0.93, 1, 0.96),
  amberBg: rgb(1, 0.97, 0.9),
};

export const PAGE_A4 = { width: 595.28, height: 841.89 } as const;
export const MARGIN = 52;
const CONTENT_LEFT = MARGIN + 10;
const CONTENT_RIGHT = PAGE_A4.width - MARGIN - 10;
const CONTENT_WIDTH = CONTENT_RIGHT - CONTENT_LEFT;
const BORDER_OUTER = 16;
const BORDER_INNER = 20;
const FOOTER_HEIGHT = 55;
const HEADER_HEIGHT = 110;

export interface LetterheadResult {
  pdf: PDFDocument;
  page: PDFPage;
  font: PDFFont;
  fontBold: PDFFont;
  fontItalic: PDFFont;
  y: number;
}

// ═══════════════════════════════════════════════════════════════════════════
// ORNATE PAGE DECORATION
// ═══════════════════════════════════════════════════════════════════════════

function drawOrnatePageDecoration(
  page: PDFPage,
  font: PDFFont,
  fontBold: PDFFont,
  pageNum: number,
  totalPages: number,
) {
  const w = PAGE_A4.width;
  const h = PAGE_A4.height;

  // ─── Premium Paper Background ───
  page.drawRectangle({
    x: 0,
    y: 0,
    width: w,
    height: h,
    color: BRAND.offWhite,
  });

  // ─── Watermark (diagonal, very faint) ───
  const watermarkText = "Shodenza";
  const watermarkSize = 80;
  const ww = fontBold.widthOfTextAtSize(watermarkText, watermarkSize);
  page.drawText(watermarkText, {
    x: w / 2 - ww / 2 + 40,
    y: h / 2 - 30,
    size: watermarkSize,
    font: fontBold,
    color: BRAND.emerald,
    opacity: 0.03,
    rotate: degrees(42),
  });

  // Second watermark line
  page.drawText("VERIFIED", {
    x: w / 2 - fontBold.widthOfTextAtSize("VERIFIED", 50) / 2 + 40,
    y: h / 2 - 80,
    size: 50,
    font: fontBold,
    color: BRAND.gold,
    opacity: 0.02,
    rotate: degrees(42),
  });

  // ─── Outer Border (emerald) ───
  page.drawRectangle({
    x: BORDER_OUTER,
    y: BORDER_OUTER,
    width: w - BORDER_OUTER * 2,
    height: h - BORDER_OUTER * 2,
    borderColor: BRAND.emeraldDeep,
    borderWidth: 3,
  });

  // ─── Gold accent line (2px inside outer) ───
  page.drawRectangle({
    x: BORDER_OUTER + 3,
    y: BORDER_OUTER + 3,
    width: w - (BORDER_OUTER + 3) * 2,
    height: h - (BORDER_OUTER + 3) * 2,
    borderColor: BRAND.gold,
    borderWidth: 1.2,
  });

  // ─── Inner border (finer, closer to content) ───
  page.drawRectangle({
    x: BORDER_INNER + 8,
    y: BORDER_INNER + 8,
    width: w - (BORDER_INNER + 8) * 2,
    height: h - (BORDER_INNER + 8) * 2,
    borderColor: BRAND.emerald,
    borderWidth: 0.5,
    opacity: 0.5,
  });

  // ─── Corner Flourishes ───
  drawCornerFlourish(page, BORDER_OUTER + 8, h - BORDER_OUTER - 8, "tl");
  drawCornerFlourish(page, w - BORDER_OUTER - 8, h - BORDER_OUTER - 8, "tr");
  drawCornerFlourish(page, BORDER_OUTER + 8, BORDER_OUTER + 8, "bl");
  drawCornerFlourish(page, w - BORDER_OUTER - 8, BORDER_OUTER + 8, "br");

  // ─── Footer ───
  drawFooter(page, font, fontBold, pageNum, totalPages);
}

function drawCornerFlourish(
  page: PDFPage,
  cx: number,
  cy: number,
  corner: "tl" | "tr" | "bl" | "br",
) {
  const len1 = 35;
  const len2 = 15;
  const dx = corner === "tl" || corner === "bl" ? 1 : -1;
  const dy = corner === "tl" || corner === "tr" ? -1 : 1;

  // Outer thick gold lines
  page.drawLine({
    start: { x: cx, y: cy },
    end: { x: cx + len1 * dx, y: cy },
    thickness: 2,
    color: BRAND.gold,
  });
  page.drawLine({
    start: { x: cx, y: cy },
    end: { x: cx, y: cy + len1 * dy },
    thickness: 2,
    color: BRAND.gold,
  });

  // Inner thin emerald lines
  const icx = cx + 4 * dx;
  const icy = cy + 4 * dy;
  page.drawLine({
    start: { x: icx, y: icy },
    end: { x: icx + len2 * dx, y: icy },
    thickness: 0.5,
    color: BRAND.emeraldDeep,
  });
  page.drawLine({
    start: { x: icx, y: icy },
    end: { x: icx, y: icy + len2 * dy },
    thickness: 0.5,
    color: BRAND.emeraldDeep,
  });

  // Corner diamond
  page.drawRectangle({
    x: cx - 3,
    y: cy - 3,
    width: 6,
    height: 6,
    color: BRAND.emeraldDeep,
    borderColor: BRAND.gold,
    borderWidth: 1,
  });
}

function drawFooter(
  page: PDFPage,
  font: PDFFont,
  fontBold: PDFFont,
  pageNum: number,
  totalPages: number,
) {
  const footerY = BORDER_OUTER + 25;

  // Footer separator — decorative gold line with emerald dots
  const sepY = footerY + 18;
  page.drawLine({
    start: { x: CONTENT_LEFT, y: sepY },
    end: { x: CONTENT_RIGHT, y: sepY },
    thickness: 0.5,
    color: BRAND.gold,
    opacity: 0.5,
  });

  // Center dot
  page.drawCircle({
    x: PAGE_A4.width / 2,
    y: sepY,
    size: 2,
    color: BRAND.emerald,
  });

  // Left text
  page.drawText("Shodenza — Ensuring Authenticity from Seed to Shelf", {
    x: CONTENT_LEFT,
    y: footerY,
    size: 7,
    font,
    color: BRAND.lightMuted,
  });

  // Right — page number with decoration
  const pageText = `Page ${pageNum} of ${totalPages}`;
  const pwid = font.widthOfTextAtSize(pageText, 7);
  page.drawText(pageText, {
    x: CONTENT_RIGHT - pwid,
    y: footerY,
    size: 7,
    font,
    color: BRAND.lightMuted,
  });

  // Center — blockchain logo text
  const centerText = "Base Sepolia Blockchain Verified";
  const cwid = fontBold.widthOfTextAtSize(centerText, 6);
  page.drawText(centerText, {
    x: PAGE_A4.width / 2 - cwid / 2,
    y: footerY,
    size: 6,
    font: fontBold,
    color: BRAND.emerald,
    opacity: 0.5,
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// HEADER
// ═══════════════════════════════════════════════════════════════════════════

function drawHeader(
  page: PDFPage,
  font: PDFFont,
  fontBold: PDFFont,
  opts?: { title?: string; subtitle?: string },
) {
  const headerTop = PAGE_A4.height - BORDER_INNER - 10;
  const headerBottom = headerTop - HEADER_HEIGHT;

  // Header background — deep emerald solid block for premium contrast
  page.drawRectangle({
    x: BORDER_INNER + 10,
    y: headerBottom,
    width: PAGE_A4.width - (BORDER_INNER + 10) * 2,
    height: HEADER_HEIGHT,
    color: BRAND.emeraldDeep,
  });

  // Subtle gold pattern/lines inside header
  for (let i = 0; i < HEADER_HEIGHT; i += 10) {
    page.drawLine({
      start: { x: BORDER_INNER + 10, y: headerBottom + i },
      end: { x: PAGE_A4.width - BORDER_INNER - 10, y: headerBottom + i },
      thickness: 0.2,
      color: BRAND.emerald,
      opacity: 0.2,
    });
  }

  // Thick gold bottom border for header
  page.drawRectangle({
    x: BORDER_INNER + 10,
    y: headerBottom,
    width: PAGE_A4.width - (BORDER_INNER + 10) * 2,
    height: 4,
    color: BRAND.gold,
  });

  // Logo: "Trace" (white) + "Ayur" (gold)
  const logoSize = 42;
  const logoX = CONTENT_LEFT + 20;
  const logoY = headerTop - 50;

  page.drawText("Trace", {
    x: logoX,
    y: logoY,
    size: logoSize,
    font: fontBold,
    color: BRAND.white,
  });

  const traceW = fontBold.widthOfTextAtSize("Trace", logoSize);
  page.drawText("Ayur", {
    x: logoX + traceW,
    y: logoY,
    size: logoSize,
    font: fontBold,
    color: BRAND.goldLight,
  });

  // Tagline
  page.drawText("PREMIUM SEED TO SHELF TRACEABILITY", {
    x: logoX + 4,
    y: logoY - 18,
    size: 9,
    font: fontBold,
    color: BRAND.goldMuted,
    opacity: 0.9,
  });

  // Right side — contact info
  const rightX = CONTENT_RIGHT - 20;
  const contactLines = [
    "www.shodenza.com",
    "verify@shodenza.com",
    "+91 800 123 4567",
    "Base Sepolia Blockchain",
  ];
  contactLines.forEach((txt, i) => {
    const tw = font.widthOfTextAtSize(txt, 9);
    page.drawText(txt, {
      x: rightX - tw,
      y: logoY + 15 - i * 14,
      size: 9,
      font,
      color: BRAND.white,
      opacity: 0.9,
    });
  });

  // ─── Document title bar (below header) ───
  if (opts?.title) {
    const titleBarY = headerBottom - 10;

    // Title text
    const titleW = fontBold.widthOfTextAtSize(opts.title, 18);
    page.drawText(opts.title, {
      x: PAGE_A4.width / 2 - titleW / 2,
      y: titleBarY - 25,
      size: 18,
      font: fontBold,
      color: BRAND.emeraldDeep,
    });

    // Decorative lines around title
    const lineW = 100;
    page.drawLine({
      start: {
        x: PAGE_A4.width / 2 - titleW / 2 - lineW - 15,
        y: titleBarY - 19,
      },
      end: { x: PAGE_A4.width / 2 - titleW / 2 - 15, y: titleBarY - 19 },
      thickness: 1,
      color: BRAND.gold,
    });
    page.drawLine({
      start: { x: PAGE_A4.width / 2 + titleW / 2 + 15, y: titleBarY - 19 },
      end: {
        x: PAGE_A4.width / 2 + titleW / 2 + lineW + 15,
        y: titleBarY - 19,
      },
      thickness: 1,
      color: BRAND.gold,
    });

    if (opts.subtitle) {
      const stw = font.widthOfTextAtSize(opts.subtitle, 10);
      page.drawText(opts.subtitle, {
        x: PAGE_A4.width / 2 - stw / 2,
        y: titleBarY - 40,
        size: 10,
        font: fontBold,
        color: BRAND.charcoal,
      });
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// CREATE LETTERHEAD PDF
// ═══════════════════════════════════════════════════════════════════════════

export async function createLetterheadPdf(opts?: {
  title?: string;
  subtitle?: string;
}): Promise<LetterheadResult> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([PAGE_A4.width, PAGE_A4.height]);
  const font = await pdf.embedFont(StandardFonts.TimesRoman);
  const fontBold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const fontItalic = await pdf.embedFont(StandardFonts.TimesRomanItalic);

  drawOrnatePageDecoration(page, font, fontBold, 1, 1);
  drawHeader(page, font, fontBold, opts);

  // Content starts after header + title bar
  const startY = PAGE_A4.height - BORDER_INNER - HEADER_HEIGHT - 65;

  return { pdf, page, font, fontBold, fontItalic, y: startY };
}

/**
 * Add a new page with the same premium decoration.
 */
export async function addNewPage(
  pdf: PDFDocument,
  pageNum: number,
  totalPages: number,
): Promise<{ page: PDFPage; font: PDFFont; fontBold: PDFFont; y: number }> {
  const page = pdf.addPage([PAGE_A4.width, PAGE_A4.height]);
  const font = await pdf.embedFont(StandardFonts.TimesRoman);
  const fontBold = await pdf.embedFont(StandardFonts.TimesRomanBold);

  drawOrnatePageDecoration(page, font, fontBold, pageNum, totalPages);

  // Simple header on continuation pages
  page.drawRectangle({
    x: BORDER_INNER + 8,
    y: PAGE_A4.height - BORDER_INNER - 30,
    width: PAGE_A4.width - (BORDER_INNER + 8) * 2,
    height: 22,
    color: BRAND.emeraldDeep,
  });
  page.drawText("Shodenza", {
    x: CONTENT_LEFT + 8,
    y: PAGE_A4.height - BORDER_INNER - 22,
    size: 10,
    font: fontBold,
    color: BRAND.goldLight,
  });

  const contText = `Continued — Page ${pageNum}`;
  const contW = font.widthOfTextAtSize(contText, 8);
  page.drawText(contText, {
    x: CONTENT_RIGHT - 8 - contW,
    y: PAGE_A4.height - BORDER_INNER - 20,
    size: 8,
    font,
    color: BRAND.white,
  });

  // Gold line below
  page.drawLine({
    start: { x: CONTENT_LEFT, y: PAGE_A4.height - BORDER_INNER - 32 },
    end: { x: CONTENT_RIGHT, y: PAGE_A4.height - BORDER_INNER - 32 },
    thickness: 1,
    color: BRAND.gold,
  });

  const startY = PAGE_A4.height - BORDER_INNER - 50;
  return { page, font, fontBold, y: startY };
}

/**
 * Check if we need a page break.
 */
export function needsPageBreak(y: number, requiredSpace: number = 80): boolean {
  return y < FOOTER_HEIGHT + BORDER_OUTER + requiredSpace;
}

// ═══════════════════════════════════════════════════════════════════════════
// PREMIUM TEXT RENDERING (Handles special symbols like ≤, ✓, ✗)
// ═══════════════════════════════════════════════════════════════════════════

export function measurePremiumText(
  text: string,
  font: PDFFont,
  size: number,
): number {
  const parts = text.split(/(≤|✓|✗)/);
  let width = 0;
  for (const part of parts) {
    if (part === "≤") width += size * 0.7;
    else if (part === "✓") width += size * 0.8;
    else if (part === "✗") width += size * 0.7;
    else width += font.widthOfTextAtSize(part, size);
  }
  return width;
}

export function drawPremiumText(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  font: PDFFont,
  size: number,
  color: Color,
  fontBold?: PDFFont,
) {
  const parts = text.split(/(≤|✓|✗)/);
  let currentX = x;
  for (const part of parts) {
    if (part === "≤") {
      const w = size * 0.45;
      const h = size * 0.4;
      const cy = y + size * 0.15;
      page.drawLine({
        start: { x: currentX + w, y: cy + h },
        end: { x: currentX, y: cy + h / 2 },
        thickness: 0.8,
        color,
      });
      page.drawLine({
        start: { x: currentX, y: cy + h / 2 },
        end: { x: currentX + w, y: cy },
        thickness: 0.8,
        color,
      });
      page.drawLine({
        start: { x: currentX, y: cy - h / 2.5 },
        end: { x: currentX + w, y: cy - h / 2.5 },
        thickness: 0.8,
        color,
      });
      currentX += size * 0.7;
    } else if (part === "✓") {
      const w = size * 0.6;
      const h = size * 0.6;
      const cy = y + size * 0.1;
      page.drawLine({
        start: { x: currentX, y: cy + h / 2.5 },
        end: { x: currentX + w / 3, y: cy },
        thickness: 1.2,
        color: BRAND.emerald,
      });
      page.drawLine({
        start: { x: currentX + w / 3, y: cy },
        end: { x: currentX + w, y: cy + h },
        thickness: 1.2,
        color: BRAND.emerald,
      });
      currentX += size * 0.8;
    } else if (part === "✗") {
      const w = size * 0.5;
      const h = size * 0.5;
      const cy = y + size * 0.1;
      page.drawLine({
        start: { x: currentX, y: cy },
        end: { x: currentX + w, y: cy + h },
        thickness: 1.2,
        color: BRAND.red,
      });
      page.drawLine({
        start: { x: currentX, y: cy + h },
        end: { x: currentX + w, y: cy },
        thickness: 1.2,
        color: BRAND.red,
      });
      currentX += size * 0.7;
    } else if (part.length > 0) {
      let partColor = color;
      let partFont = font;
      if (part.trim() === "PASS") {
        partColor = BRAND.emeraldDark;
        partFont = fontBold || font;
      } else if (part.trim() === "FAIL") {
        partColor = BRAND.red;
        partFont = fontBold || font;
      }
      page.drawText(part, {
        x: currentX,
        y,
        size,
        font: partFont,
        color: partColor,
      });
      currentX += partFont.widthOfTextAtSize(part, size);
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// CONTENT DRAWING HELPERS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Draw a section heading with decorative underline and emerald dot.
 */
export function drawSectionHeading(
  page: PDFPage,
  text: string,
  y: number,
  fontBold: PDFFont,
): number {
  // Decorative emerald dot
  page.drawCircle({
    x: CONTENT_LEFT + 3,
    y: y + 4,
    size: 3,
    color: BRAND.emerald,
  });

  page.drawText(text.toUpperCase(), {
    x: CONTENT_LEFT + 12,
    y,
    size: 12,
    font: fontBold,
    color: BRAND.emeraldDark,
  });

  // Gold underline
  page.drawLine({
    start: { x: CONTENT_LEFT, y: y - 5 },
    end: { x: CONTENT_RIGHT, y: y - 5 },
    thickness: 1,
    color: BRAND.gold,
    opacity: 0.6,
  });

  // Fine emerald line below gold
  page.drawLine({
    start: { x: CONTENT_LEFT, y: y - 7 },
    end: { x: CONTENT_LEFT + 80, y: y - 7 },
    thickness: 0.5,
    color: BRAND.emerald,
    opacity: 0.3,
  });

  return y - 24;
}

/**
 * Draw a sub-section heading.
 */
export function drawSubHeading(
  page: PDFPage,
  text: string,
  y: number,
  fontBold: PDFFont,
): number {
  page.drawText(text, {
    x: CONTENT_LEFT + 4,
    y,
    size: 10,
    font: fontBold,
    color: BRAND.charcoal,
  });

  page.drawLine({
    start: { x: CONTENT_LEFT + 4, y: y - 3 },
    end: {
      x: CONTENT_LEFT + 4 + fontBold.widthOfTextAtSize(text, 10),
      y: y - 3,
    },
    thickness: 0.4,
    color: BRAND.borderGray,
  });

  return y - 18;
}

/**
 * Draw a key-value row with premium styling.
 */
export function drawKeyValue(
  page: PDFPage,
  label: string,
  value: string,
  y: number,
  font: PDFFont,
  fontBold: PDFFont,
  opts?: { labelWidth?: number; isEven?: boolean },
): number {
  const labelWidth = opts?.labelWidth || 160;

  // Subtle alternating background
  if (opts?.isEven) {
    page.drawRectangle({
      x: CONTENT_LEFT,
      y: y - 4,
      width: CONTENT_WIDTH,
      height: 16,
      color: BRAND.tableRowAlt,
    });
  }

  page.drawText(label, {
    x: CONTENT_LEFT + 8,
    y,
    size: 9,
    font,
    color: BRAND.muted,
  });

  // Dot leaders between label and value
  const dotStart = CONTENT_LEFT + 8 + font.widthOfTextAtSize(label, 9) + 4;
  const dotEnd = CONTENT_LEFT + labelWidth - 4;
  if (dotEnd - dotStart > 10) {
    for (let dx = dotStart; dx < dotEnd; dx += 4) {
      page.drawCircle({ x: dx, y: y + 3, size: 0.3, color: BRAND.borderGray });
    }
  }

  // Truncate value if too long
  const maxValueWidth = CONTENT_WIDTH - labelWidth - 20;
  let displayValue = value;
  while (
    fontBold.widthOfTextAtSize(displayValue, 9.5) > maxValueWidth &&
    displayValue.length > 3
  ) {
    displayValue = displayValue.slice(0, -4) + "...";
  }

  page.drawText(displayValue, {
    x: CONTENT_LEFT + labelWidth,
    y,
    size: 9.5,
    font: fontBold,
    color: BRAND.dark,
  });

  return y - 17;
}

/**
 * Draw a proper data table with header and rows.
 */
export function drawTable(
  page: PDFPage,
  headers: string[],
  rows: string[][],
  y: number,
  font: PDFFont,
  fontBold: PDFFont,
  opts?: { colWidths?: number[] },
): number {
  const colWidths =
    opts?.colWidths || headers.map(() => CONTENT_WIDTH / headers.length);
  const rowHeight = 18;
  const headerHeight = 22;

  // Table header background
  page.drawRectangle({
    x: CONTENT_LEFT,
    y: y - headerHeight + 4,
    width: CONTENT_WIDTH,
    height: headerHeight,
    color: BRAND.tableHeaderBg,
  });

  // Header text
  let xPos = CONTENT_LEFT + 6;
  headers.forEach((h, i) => {
    page.drawText(h, {
      x: xPos,
      y: y - 10,
      size: 8,
      font: fontBold,
      color: BRAND.white,
    });
    xPos += colWidths[i];
  });

  let currentY = y - headerHeight - 2;

  // Rows
  rows.forEach((row, rIdx) => {
    // Alternating row background
    page.drawRectangle({
      x: CONTENT_LEFT,
      y: currentY - rowHeight + 6,
      width: CONTENT_WIDTH,
      height: rowHeight,
      color: rIdx % 2 === 0 ? BRAND.tableRowNormal : BRAND.tableRowAlt,
    });

    // Row bottom border
    page.drawLine({
      start: { x: CONTENT_LEFT, y: currentY - rowHeight + 6 },
      end: { x: CONTENT_RIGHT, y: currentY - rowHeight + 6 },
      thickness: 0.3,
      color: BRAND.borderLight,
    });

    let rx = CONTENT_LEFT + 6;
    row.forEach((cell, cIdx) => {
      const maxW = colWidths[cIdx] - 12;
      let disp = cell;
      while (measurePremiumText(disp, font, 8.5) > maxW && disp.length > 3) {
        disp = disp.slice(0, -4) + "...";
      }
      drawPremiumText(
        page,
        disp,
        rx,
        currentY - 6,
        font,
        8.5,
        BRAND.dark,
        fontBold,
      );
      rx += colWidths[cIdx];
    });

    currentY -= rowHeight;
  });

  // Table bottom border (thicker)
  page.drawLine({
    start: { x: CONTENT_LEFT, y: currentY + 6 },
    end: { x: CONTENT_RIGHT, y: currentY + 6 },
    thickness: 1,
    color: BRAND.emeraldDark,
    opacity: 0.3,
  });

  return currentY - 4;
}

/**
 * Draw a score bar (like a progress bar).
 */
export function drawScoreBar(
  page: PDFPage,
  label: string,
  score: number,
  y: number,
  font: PDFFont,
  fontBold: PDFFont,
): number {
  const barX = CONTENT_LEFT + 110;
  const barWidth = 180;
  const barHeight = 10;

  // Label
  page.drawText(label, {
    x: CONTENT_LEFT + 8,
    y: y,
    size: 9,
    font,
    color: BRAND.muted,
  });

  // Bar background
  page.drawRectangle({
    x: barX,
    y: y - 2,
    width: barWidth,
    height: barHeight,
    color: BRAND.borderLight,
  });

  // Bar fill — color based on score
  const fillColor =
    score >= 80 ? BRAND.emerald : score >= 60 ? BRAND.gold : BRAND.red;

  page.drawRectangle({
    x: barX,
    y: y - 2,
    width: (score / 100) * barWidth,
    height: barHeight,
    color: fillColor,
  });

  // Score text
  page.drawText(`${score}/100`, {
    x: barX + barWidth + 8,
    y: y,
    size: 9,
    font: fontBold,
    color: fillColor,
  });

  return y - 20;
}

/**
 * Draw a status badge (pass/fail/warning).
 */
export function drawStatusBadge(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  font: PDFFont,
  variant: "pass" | "fail" | "warning",
): void {
  const colors = {
    pass: { bg: BRAND.greenBg, text: BRAND.emeraldDark, border: BRAND.emerald },
    fail: { bg: BRAND.redBg, text: BRAND.red, border: BRAND.red },
    warning: {
      bg: BRAND.amberBg,
      text: rgb(0.7, 0.5, 0.05),
      border: BRAND.gold,
    },
  };
  const color = colors[variant];
  const w = font.widthOfTextAtSize(text, 7.5) + 14;

  page.drawRectangle({
    x: x - 2,
    y: y - 3,
    width: w,
    height: 14,
    color: color.bg,
    borderColor: color.border,
    borderWidth: 0.5,
  });

  page.drawText(text, {
    x: x + 5,
    y: y,
    size: 7.5,
    font,
    color: color.text,
  });
}

/**
 * Draw a certificate-style stamp / seal area.
 */
export function drawCertificationSeal(
  page: PDFPage,
  y: number,
  font: PDFFont,
  fontBold: PDFFont,
  fontItalic: PDFFont,
  opts?: { batchId?: string; date?: string; grade?: string },
): number {
  const centerX = PAGE_A4.width / 2;

  // Decorative divider
  page.drawLine({
    start: { x: CONTENT_LEFT, y: y },
    end: { x: centerX - 40, y: y },
    thickness: 1,
    color: BRAND.gold,
    opacity: 0.6,
  });
  // Diamond in center
  page.drawRectangle({
    x: centerX - 3,
    y: y - 3,
    width: 6,
    height: 6,
    color: BRAND.emeraldDeep,
    rotate: degrees(45),
  });
  page.drawLine({
    start: { x: centerX + 40, y: y },
    end: { x: CONTENT_RIGHT, y: y },
    thickness: 1,
    color: BRAND.gold,
    opacity: 0.6,
  });

  let cy = y - 35;

  // "CERTIFIED" Stamp
  const stampText = "OFFICIAL SHODENZA CERTIFICATION";
  const stampW = fontBold.widthOfTextAtSize(stampText, 16);
  page.drawText(stampText, {
    x: centerX - stampW / 2,
    y: cy,
    size: 16,
    font: fontBold,
    color: BRAND.emeraldDeep,
  });
  cy -= 20;

  // Grade badge (if provided)
  if (opts?.grade) {
    const gradeText = `QUALITY GRADE: ${opts.grade}`;
    const gw = fontBold.widthOfTextAtSize(gradeText, 12);

    // Gold background for grade
    page.drawRectangle({
      x: centerX - gw / 2 - 10,
      y: cy - 4,
      width: gw + 20,
      height: 18,
      color: BRAND.goldLight,
      borderColor: BRAND.gold,
      borderWidth: 1,
    });

    page.drawText(gradeText, {
      x: centerX - gw / 2,
      y: cy,
      size: 12,
      font: fontBold,
      color: BRAND.emeraldDeep,
    });
    cy -= 24;
  }

  // Verification info
  if (opts?.batchId) {
    const verifyText = `Blockchain Batch ID: ${opts.batchId}`;
    const vw = font.widthOfTextAtSize(verifyText, 10);
    page.drawText(verifyText, {
      x: centerX - vw / 2,
      y: cy,
      size: 10,
      font,
      color: BRAND.charcoal,
    });
    cy -= 16;
  }

  if (opts?.date) {
    const dateText = `Date of Issuance: ${opts.date}`;
    const dw = font.widthOfTextAtSize(dateText, 10);
    page.drawText(dateText, {
      x: centerX - dw / 2,
      y: cy,
      size: 10,
      font: fontItalic,
      color: BRAND.charcoal,
    });
    cy -= 20;
  }

  // Signature lines
  cy -= 20;
  const sigLineWidth = 160;
  const leftSigX = CONTENT_LEFT + 20;
  const rightSigX = CONTENT_RIGHT - 20 - sigLineWidth;

  // Left signature
  page.drawLine({
    start: { x: leftSigX, y: cy },
    end: { x: leftSigX + sigLineWidth, y: cy },
    thickness: 1,
    color: BRAND.emeraldDeep,
  });
  page.drawText("Authorized Signatory", {
    x: leftSigX + 30,
    y: cy - 14,
    size: 9,
    font: fontItalic,
    color: BRAND.charcoal,
  });

  // Right signature
  page.drawLine({
    start: { x: rightSigX, y: cy },
    end: { x: rightSigX + sigLineWidth, y: cy },
    thickness: 1,
    color: BRAND.emeraldDeep,
  });
  page.drawText("Chief Laboratory Director", {
    x: rightSigX + 25,
    y: cy - 14,
    size: 9,
    font: fontItalic,
    color: BRAND.charcoal,
  });

  // Intricate Circular seal in center
  const sealY = cy + 20;
  const sealRadius = 35;

  // Outer jagged edge (simulated with multiple rotated squares)
  for (let i = 0; i < 12; i++) {
    page.drawRectangle({
      x: centerX - sealRadius,
      y: sealY - sealRadius,
      width: sealRadius * 2,
      height: sealRadius * 2,
      color: BRAND.gold,
      rotate: degrees(i * 15),
    });
  }

  // Inner circles
  page.drawCircle({
    x: centerX,
    y: sealY,
    size: sealRadius - 2,
    color: BRAND.emeraldDeep,
  });
  page.drawCircle({
    x: centerX,
    y: sealY,
    size: sealRadius - 6,
    color: BRAND.emeraldDeep,
    borderColor: BRAND.goldLight,
    borderWidth: 1.5,
  });

  // Seal Text
  const sText1 = "VERIFIED";
  const sW1 = fontBold.widthOfTextAtSize(sText1, 10);
  page.drawText(sText1, {
    x: centerX - sW1 / 2,
    y: sealY + 4,
    size: 10,
    font: fontBold,
    color: BRAND.goldLight,
  });

  const sText2 = "100% PURE";
  const sW2 = fontBold.widthOfTextAtSize(sText2, 8);
  page.drawText(sText2, {
    x: centerX - sW2 / 2,
    y: sealY - 8,
    size: 8,
    font: fontBold,
    color: BRAND.white,
  });

  return cy - 50;
}

/**
 * Draw a text paragraph with word wrapping.
 */
export function drawWrappedText(
  page: PDFPage,
  text: string,
  y: number,
  font: PDFFont,
  opts?: {
    maxWidth?: number;
    size?: number;
    color?: typeof BRAND.dark;
    indent?: number;
  },
): number {
  const size = opts?.size || 9;
  const maxWidth = opts?.maxWidth || CONTENT_WIDTH - 16;
  const color = opts?.color || BRAND.muted;
  const indent = opts?.indent || 8;
  const lineHeight = size + 4;

  const words = text.split(" ");
  let currentLine = "";
  let currentY = y;

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (font.widthOfTextAtSize(testLine, size) > maxWidth) {
      page.drawText(currentLine, {
        x: CONTENT_LEFT + indent,
        y: currentY,
        size,
        font,
        color,
      });
      currentY -= lineHeight;
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }

  if (currentLine) {
    page.drawText(currentLine, {
      x: CONTENT_LEFT + indent,
      y: currentY,
      size,
      font,
      color,
    });
    currentY -= lineHeight;
  }

  return currentY;
}

/**
 * Draw a decorative section divider.
 */
export function drawSectionDivider(page: PDFPage, y: number): number {
  const centerX = PAGE_A4.width / 2;

  page.drawLine({
    start: { x: CONTENT_LEFT + 40, y },
    end: { x: centerX - 8, y },
    thickness: 0.3,
    color: BRAND.borderGray,
  });

  page.drawCircle({
    x: centerX,
    y,
    size: 1.5,
    color: BRAND.emerald,
    opacity: 0.4,
  });

  page.drawLine({
    start: { x: centerX + 8, y },
    end: { x: CONTENT_RIGHT - 40, y },
    thickness: 0.3,
    color: BRAND.borderGray,
  });

  return y - 16;
}

/**
 * Finalize and download the PDF.
 */
export async function downloadPdf(
  pdf: PDFDocument,
  filename: string,
): Promise<void> {
  const bytes = await pdf.save();
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
