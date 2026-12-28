import { processChat } from "./chat-engine";
import { getHerbByKey, HERB_DATABASE, searchHerbs } from "./herb-knowledge-base";
import { getQualityStandards } from "./quality-standards";
import { analyzeHerbImage } from "./vision-engine";

/**
 * Shodenza Unified AI Engine
 * 100% Local / Edge AI — Zero External APIs
 */
export class ShodenzaAI {

  // ─── Chat / NLP ─────────────────────────────────────────────────────────────

  /**
   * Process a natural language query and return a smart response
   */
  static async chat(message: string): Promise<string> {
    return processChat(message);
  }

  // ─── Vision / Quality Analysis ──────────────────────────────────────────────

  /**
   * Analyze an image buffer to identify herbs and assess quality
   */
  static async analyzeImage(imageBuffer: Buffer, expectedHerb?: string) {
    return analyzeHerbImage(imageBuffer, expectedHerb);
  }

  // ─── Knowledge Base ─────────────────────────────────────────────────────────

  /**
   * Get complete database of 300+ Indian herbs
   */
  static getAllHerbs() {
    return HERB_DATABASE;
  }

  /**
   * Search for herbs by name, scientific name, or uses
   */
  static search(query: string, limit = 5) {
    return searchHerbs(query, limit);
  }

  /**
   * Get a specific herb's full profile by its key
   */
  static getHerb(key: string) {
    return getHerbByKey(key);
  }

  /**
   * Get WHO/AYUSH/FSSAI quality standards
   */
  static getStandards() {
    return getQualityStandards();
  }
}
