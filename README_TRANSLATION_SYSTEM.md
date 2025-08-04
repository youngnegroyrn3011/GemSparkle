# Comprehensive Translation System Documentation

## Overview

The Gem Passion website now includes a comprehensive translation system that automatically translates all website content based on the user's selected language. The system supports English, Norwegian, Swahili, and Afrikaans with intelligent text matching and context-aware translations.

## Features

✅ **Automatic Language Detection** - Detects and remembers user's preferred language
✅ **Real-time Translation** - Instantly translates content when language is changed
✅ **Smart Text Matching** - Intelligently matches English text to appropriate translations
✅ **Context-Aware** - Different translations for different contexts (product, navigation, etc.)
✅ **Performance Optimized** - Caches translations for better performance
✅ **HTML Content Support** - Translates HTML content while preserving tags
✅ **Batch Translation** - Translate multiple texts at once
✅ **Fallback System** - Falls back to English if translation not found

## Supported Languages

| Language | Code | Coverage |
|----------|------|----------|
| English | `en` | 100% (Base language) |
| Norwegian | `no` | 100% |
| Swahili | `sw` | 100% |
| Afrikaans | `af` | 100% |

## How to Use

### 1. Basic Translation

```tsx
import { useTranslator } from '@/hooks/useTranslator';

function MyComponent() {
  const { translate } = useTranslator();
  
  return (
    <div>
      <h1>{translate("Welcome to Gem Passion")}</h1>
      <button>{translate("Add to Cart")}</button>
    </div>
  );
}
```

### 2. Multiple Translations

```tsx
import { useTranslator } from '@/hooks/useTranslator';

function MyComponent() {
  const { translateMultiple } = useTranslator();
  
  const [welcome, addToCart, contact] = translateMultiple([
    "Welcome to Gem Passion",
    "Add to Cart", 
    "Contact Us"
  ]);
  
  return (
    <div>
      <h1>{welcome}</h1>
      <button>{addToCart}</button>
      <a href="/contact">{contact}</a>
    </div>
  );
}
```

### 3. Context-Aware Translation

```tsx
import { useTranslator } from '@/hooks/useTranslator';

function ProductComponent() {
  const { translateWithContext } = useTranslator();
  
  return (
    <div>
      <h2>{translateWithContext("Details", "product")}</h2>
      <nav>{translateWithContext("Home", "navigation")}</nav>
      <form>{translateWithContext("Submit", "form")}</form>
    </div>
  );
}
```

### 4. Smart Translation

```tsx
import { useTranslator } from '@/hooks/useTranslator';

function SmartComponent() {
  const { smartTranslate } = useTranslator();
  
  return (
    <div>
      <p>{smartTranslate("PREMIUM COLLECTION", { preserveCase: true })}</p>
      <p>{smartTranslate("Unknown text", { fallback: "Default text" })}</p>
    </div>
  );
}
```

### 5. HTML Content Translation

```tsx
import { useTranslator } from '@/hooks/useTranslator';

function HtmlComponent() {
  const { translateHTML } = useTranslator();
  
  const htmlContent = "<p>Welcome to <strong>Gem Passion</strong></p>";
  
  return (
    <div dangerouslySetInnerHTML={{ 
      __html: translateHTML(htmlContent) 
    }} />
  );
}
```

## Language Selection

Users can change their language preference using the LanguageSelector component:

```tsx
import { LanguageSelector } from '@/components/LanguageSelector';

function Header() {
  return (
    <header>
      <LanguageSelector variant="header" />
    </header>
  );
}
```

## Supported Content Types

The translation system can handle:

- **Navigation menus** (Home, Products, Categories, etc.)
- **Product information** (descriptions, categories, stock status)
- **E-commerce actions** (Add to Cart, Checkout, etc.)
- **Customer service** (Contact Us, WhatsApp Support, etc.)
- **Admin panel** (Dashboard, Product Management, etc.)
- **Forms** (labels, buttons, validation messages)
- **Footer content** (company info, links, etc.)
- **Promotional content** (banners, special offers, etc.)

## Translation Coverage

### Navigation & Interface
- All menu items and navigation elements
- Buttons and action items
- Status messages and notifications
- Form labels and placeholders

### Product Catalog
- Category names and descriptions
- Product actions (Add to Cart, View Details)
- Stock status indicators
- Price formatting

### Customer Support
- Contact information and methods
- WhatsApp integration messages
- Help and support content
- Consultation and inquiry forms

### Admin Panel
- Dashboard and management interfaces
- Product management actions
- Inventory and stock controls
- User authentication elements

## Technical Implementation

### Core Files

1. **`/client/src/lib/translations.ts`** - Main translation data
2. **`/client/src/lib/translator.ts`** - Translation engine
3. **`/client/src/hooks/useTranslator.ts`** - React hook interface
4. **`/client/src/hooks/useLanguage.ts`** - Language management

### Translation Data Structure

```typescript
interface TranslationTexts {
  // Navigation
  home: string;
  products: string;
  categories: string;
  
  // Product actions
  addToCart: string;
  viewDetails: string;
  
  // Status messages
  inStock: string;
  outOfStock: string;
  
  // And many more...
}
```

### Performance Features

- **Caching**: Translations are cached for better performance
- **Lazy Loading**: Only loads translations for the current language
- **Smart Matching**: Intelligent text matching reduces translation overhead
- **Batch Operations**: Multiple translations processed efficiently

## Language-Specific Features

### Norwegian (no)
- Proper Norwegian grammar and sentence structure
- Cultural context for business and gemstone terminology
- Norwegian currency and formatting preferences

### Swahili (sw)
- East African cultural context
- Appropriate business and gemstone terminology in Swahili
- Regional variations considered

### Afrikaans (af)
- South African cultural context
- Proper Afrikaans grammar and terminology
- Regional business practices reflected

## Extending the System

### Adding New Languages

1. Add translations to `/client/src/lib/translations.ts`:

```typescript
export const newLanguageTexts: TranslationTexts = {
  home: "Translated Home",
  products: "Translated Products",
  // ... all other fields
};

export const translations = {
  en: englishTexts,
  no: norwegianTexts,
  sw: swahiliTexts,
  af: afrikaansTexts,
  newLang: newLanguageTexts // Add here
};
```

2. Update the SupportedLanguage type:

```typescript
export type SupportedLanguage = 'en' | 'no' | 'sw' | 'af' | 'newLang';
```

### Adding New Translation Keys

1. Add to the TranslationTexts interface
2. Add translations for all supported languages
3. The system will automatically pick up new keys

## Best Practices

### Do's
- Always use the translation hooks in components
- Provide context when translating ambiguous terms
- Use batch translation for multiple texts
- Test translations in all supported languages

### Don'ts
- Don't hardcode translated text directly in components
- Don't translate technical terms like product names unnecessarily
- Don't forget to handle edge cases and fallbacks
- Don't assume all text needs translation (some may be universal)

## Testing the Translation System

1. **Switch Languages**: Use the language selector to test all languages
2. **Check Coverage**: Ensure all visible text is translated
3. **Test Edge Cases**: Try unusual text inputs and verify fallbacks
4. **Performance Testing**: Check translation speed with large content
5. **Visual Testing**: Ensure translations fit UI layouts properly

## Troubleshooting

### Common Issues

1. **Text not translating**: Check if the text exists in translation files
2. **Wrong translation**: Verify the correct context is being used
3. **Performance issues**: Check if caching is working properly
4. **Layout breaking**: Ensure translated text fits in UI components

### Debug Mode

You can check translation status:

```tsx
const { isTranslationAvailable } = useTranslator();
console.log("Can translate:", isTranslationAvailable("Some text"));
```

## Future Enhancements

- [ ] Add more languages (French, German, Spanish, Arabic, Chinese)
- [ ] Implement advanced RTL language support
- [ ] Add translation management interface for admins
- [ ] Integrate with professional translation services
- [ ] Add voice/audio translation features
- [ ] Implement dynamic translation updates without code changes

---

This translation system provides comprehensive multilingual support for the Gem Passion website, ensuring a localized experience for customers worldwide.