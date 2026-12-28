/**
 * Shodenza AI Quality Analysis Engine — v5
 *
 * 100% Local Unified Pipeline:
 * 1. Hugging Face MobileNetV3 for content classification (plant gating)
 * 2. Sharp for HSV pixel analysis
 * 3. Statistical distance matching against 300+ Indian herbs
 */

import { ShodenzaAI } from "@/lib/ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const imageFile = formData.get("image") as File | null;
    const expectedHerb = formData.get("expectedHerb") as string | undefined;

    if (!imageFile) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    // Convert the uploaded file to a Buffer
    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Run the entire vision pipeline through our unified AI
    const report = await ShodenzaAI.analyzeImage(buffer, expectedHerb);

    // If it's not a plant, return early
    if (!report.isHerb) {
      return NextResponse.json({
         identification: { isHerb: false, rejectionReason: report.rejectionReason },
         herb: null,
         quality: null
      });
    }

    // Structure response format to perfectly match what the frontend expects
    return NextResponse.json({
      identification: {
         isHerb: true,
         confidence: report.confidence,
      },
      herb: report.herb,
      quality: {
         overall: report.quality.overall,
         colorScore: report.quality.color,
         textureScore: report.quality.texture,
         freshnessScore: report.quality.freshness,
         contaminationScore: report.quality.contamination,
         grade: report.quality.grade,
      },
      detailedMatches: report.allCandidates,
      imageHashSha256: report.imageHashSha256,
    });

  } catch (error: any) {
    console.error("Quality Analysis Workflow Error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to analyze image." },
      { status: 500 }
    );
  }
}
