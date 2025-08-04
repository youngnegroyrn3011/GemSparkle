import { getTranslations, type SupportedLanguage } from "@/lib/translations";

/**
 * Dynamic Translation Function
 * 
 * This function provides comprehensive translation capabilities for the entire website.
 * It automatically translates all text content based on the user's selected language.
 * 
 * Usage:
 * 1. Import the useTranslator hook in any component
 * 2. Get the translate function: const { translate } = useTranslator();
 * 3. Use it to translate any text: translate("Hello World")
 * 
 * Features:
 * - Automatic language detection from user preference
 * - Fallback to English if translation not found
 * - Support for dynamic content translation
 * - Cache translations for performance
 * - Real-time language switching
 */

// Translation cache for performance optimization
const translationCache = new Map<string, Map<SupportedLanguage, string>>();

/**
 * Core translation function that finds the best translation for any text
 */
export function translateText(
  text: string, 
  targetLanguage: SupportedLanguage, 
  context?: string
): string {
  // Check cache first
  const cacheKey = `${text}:${context || 'default'}`;
  if (translationCache.has(cacheKey)) {
    const langCache = translationCache.get(cacheKey)!;
    if (langCache.has(targetLanguage)) {
      return langCache.get(targetLanguage)!;
    }
  }

  // Get translations for target language
  const translations = getTranslations(targetLanguage);
  const englishTranslations = getTranslations('en');

  // Find matching translation by searching through all translation keys
  let translation = findBestTranslation(text, translations, englishTranslations);

  // Cache the result
  if (!translationCache.has(cacheKey)) {
    translationCache.set(cacheKey, new Map());
  }
  translationCache.get(cacheKey)!.set(targetLanguage, translation);

  return translation;
}

/**
 * Smart translation finder that matches English text to appropriate translation
 */
function findBestTranslation(
  englishText: string,
  targetTranslations: any,
  englishTranslations: any
): string {
  const normalizedInput = englishText.toLowerCase().trim();

  // Direct key lookup (for exact matches)
  for (const [key, englishValue] of Object.entries(englishTranslations)) {
    if (typeof englishValue === 'string' && 
        englishValue.toLowerCase() === normalizedInput) {
      return (targetTranslations as any)[key] || englishText;
    }
  }

  // Partial match (for phrases containing the text)
  for (const [key, englishValue] of Object.entries(englishTranslations)) {
    if (typeof englishValue === 'string' && 
        englishValue.toLowerCase().includes(normalizedInput)) {
      return (targetTranslations as any)[key] || englishText;
    }
  }

  // Common patterns and phrases
  const commonPatterns = getCommonPatterns();
  for (const pattern of commonPatterns) {
    if (pattern.english.test(normalizedInput)) {
      return pattern.getTranslation(targetTranslations, englishText);
    }
  }

  // Return original text if no translation found
  return englishText;
}

/**
 * Common translation patterns for dynamic content
 */
function getCommonPatterns() {
  return [
    // Price patterns
    {
      english: /\$[\d,]+\.?\d*/,
      getTranslation: (translations: any, original: string) => original // Keep price format
    },
    
    // Product names (keep original)
    {
      english: /(charoite|citrine|quartz|amber|agate|aquamarine)/i,
      getTranslation: (translations: any, original: string) => original
    },
    
    // Action phrases
    {
      english: /add to cart/i,
      getTranslation: (translations: any, original: string) => translations.addToCart || original
    },
    
    {
      english: /contact us/i,
      getTranslation: (translations: any, original: string) => translations.contactUs || original
    },
    
    {
      english: /view details/i,
      getTranslation: (translations: any, original: string) => translations.viewDetails || original
    },
    
    // Status phrases
    {
      english: /in stock/i,
      getTranslation: (translations: any, original: string) => translations.inStock || original
    },
    
    {
      english: /out of stock/i,
      getTranslation: (translations: any, original: string) => translations.outOfStock || original
    },
    
    // Navigation
    {
      english: /home/i,
      getTranslation: (translations: any, original: string) => translations.home || original
    },
    
    {
      english: /products/i,
      getTranslation: (translations: any, original: string) => translations.products || original
    },
    
    {
      english: /gallery/i,
      getTranslation: (translations: any, original: string) => translations.gallery || original
    },
    
    // Categories
    {
      english: /healing stones/i,
      getTranslation: (translations: any, original: string) => translations.healingStones || original
    },
    
    {
      english: /birthstones/i,
      getTranslation: (translations: any, original: string) => translations.birthstones || original
    },
    
    {
      english: /rare specimens/i,
      getTranslation: (translations: any, original: string) => translations.rareSpecimens || original
    },
    
    {
      english: /raw crystals/i,
      getTranslation: (translations: any, original: string) => translations.rawCrystals || original
    }
  ];
}

/**
 * Batch translation function for multiple texts
 */
export function translateBatch(
  texts: string[],
  targetLanguage: SupportedLanguage,
  context?: string
): string[] {
  return texts.map(text => translateText(text, targetLanguage, context));
}

/**
 * Translation function for HTML content (preserves HTML tags)
 */
export function translateHtml(
  htmlContent: string,
  targetLanguage: SupportedLanguage,
  context?: string
): string {
  // Extract text content while preserving HTML structure
  const textRegex = />([^<]+)</g;
  
  return htmlContent.replace(textRegex, (match, textContent) => {
    if (textContent.trim()) {
      const translated = translateText(textContent.trim(), targetLanguage, context);
      return `>${translated}<`;
    }
    return match;
  });
}

/**
 * Context-aware translation for specific sections
 */
export function translateInContext(
  text: string,
  targetLanguage: SupportedLanguage,
  context: 'product' | 'navigation' | 'admin' | 'cart' | 'footer' | 'form'
): string {
  return translateText(text, targetLanguage, context);
}

/**
 * Clear translation cache (useful for testing or memory management)
 */
export function clearTranslationCache(): void {
  translationCache.clear();
}

/**
 * Get translation statistics
 */
export function getTranslationStats(): {
  cacheSize: number;
  supportedLanguages: string[];
  lastUpdate: Date;
} {
  return {
    cacheSize: translationCache.size,
    supportedLanguages: ['en', 'no', 'sw', 'af'],
    lastUpdate: new Date()
  };
}