import { useCallback } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { 
  translateText, 
  translateBatch, 
  translateHtml, 
  translateInContext
} from '@/lib/translator';
import type { SupportedLanguage } from '@/lib/translations';

/**
 * Translator Hook
 * 
 * This hook provides easy access to translation functions throughout the application.
 * It automatically uses the current user's selected language and provides various
 * translation methods for different use cases.
 * 
 * Usage:
 * ```tsx
 * const { translate, translateMultiple, translateHTML } = useTranslator();
 * 
 * // Basic translation
 * const translatedText = translate("Hello World");
 * 
 * // Multiple translations
 * const [hello, world] = translateMultiple(["Hello", "World"]);
 * 
 * // HTML content translation
 * const translatedHTML = translateHTML("<p>Hello World</p>");
 * ```
 */
export function useTranslator() {
  const { currentLanguage } = useLanguage();

  /**
   * Translate a single text string
   */
  const translate = useCallback((
    text: string,
    context?: string
  ): string => {
    return translateText(text, currentLanguage as SupportedLanguage, context);
  }, [currentLanguage]);

  /**
   * Translate multiple text strings at once
   */
  const translateMultiple = useCallback((
    texts: string[],
    context?: string
  ): string[] => {
    return translateBatch(texts, currentLanguage as SupportedLanguage, context);
  }, [currentLanguage]);

  /**
   * Translate HTML content while preserving tags
   */
  const translateHTML = useCallback((
    htmlContent: string,
    context?: string
  ): string => {
    return translateHtml(htmlContent, currentLanguage as SupportedLanguage, context);
  }, [currentLanguage]);

  /**
   * Context-aware translation for specific sections
   */
  const translateWithContext = useCallback((
    text: string,
    context: 'product' | 'navigation' | 'admin' | 'cart' | 'footer' | 'form'
  ): string => {
    return translateInContext(text, currentLanguage as SupportedLanguage, context);
  }, [currentLanguage]);

  /**
   * Conditional translation (only translate if different from current language)
   */
  const conditionalTranslate = useCallback((
    text: string,
    sourceLanguage: SupportedLanguage = 'en',
    context?: string
  ): string => {
    if (currentLanguage === sourceLanguage) {
      return text;
    }
    return translateText(text, currentLanguage as SupportedLanguage, context);
  }, [currentLanguage]);

  /**
   * Format and translate price with currency
   */
  const translatePrice = useCallback((
    price: number,
    currency: string = 'USD'
  ): string => {
    // Basic price formatting - can be enhanced with currency formatting
    const formatted = `${currency} ${price.toFixed(2)}`;
    
    // Translate currency name if needed
    const translations: Record<string, Record<string, string>> = {
      no: { 'USD': 'USD', 'EUR': 'EUR', 'NOK': 'NOK' },
      sw: { 'USD': 'USD', 'EUR': 'EUR', 'KES': 'KES' },
      af: { 'USD': 'USD', 'EUR': 'EUR', 'ZAR': 'ZAR' }
    };

    const langTranslations = translations[currentLanguage as string];
    if (langTranslations && langTranslations[currency]) {
      return formatted.replace(currency, langTranslations[currency]);
    }

    return formatted;
  }, [currentLanguage]);

  /**
   * Smart translation that detects content type
   */
  const smartTranslate = useCallback((
    content: string,
    options?: {
      preserveCase?: boolean;
      context?: string;
      fallback?: string;
    }
  ): string => {
    const { preserveCase = false, context, fallback } = options || {};
    
    let translated = translateText(content, currentLanguage as SupportedLanguage, context);
    
    // If translation failed and fallback provided
    if (translated === content && fallback) {
      translated = fallback;
    }
    
    // Preserve original case if requested
    if (preserveCase && content !== translated) {
      if (content === content.toUpperCase()) {
        translated = translated.toUpperCase();
      } else if (content === content.toLowerCase()) {
        translated = translated.toLowerCase();
      } else if (content[0] === content[0].toUpperCase()) {
        translated = translated.charAt(0).toUpperCase() + translated.slice(1).toLowerCase();
      }
    }
    
    return translated;
  }, [currentLanguage]);

  return {
    // Core translation functions
    translate,
    translateMultiple,
    translateHTML,
    translateWithContext,
    conditionalTranslate,
    
    // Specialized functions
    translatePrice,
    smartTranslate,
    
    // Utility properties
    currentLanguage: currentLanguage as SupportedLanguage,
    isTranslationAvailable: (text: string) => {
      const translated = translate(text);
      return translated !== text;
    }
  };
}